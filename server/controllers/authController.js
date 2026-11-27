const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const OTP = require("../models/OTP");
const Session = require("../models/Session");

const sendOTPEmail = require("../services/emailService");
const generateOTP = require("../utils/generateOTP");

const hashOTP = (otp) => {
  return crypto
    .createHmac("sha256", process.env.OTP_SECRET)
    .update(otp)
    .digest("hex");
};

const isAccountLocked = (user) => {
  return user.lockUntil && user.lockUntil > new Date();
};

const recordFailedAttempt = async (user) => {
  user.failedAttempts += 1;

  if (user.failedAttempts >= 5) {
    user.lockUntil = new Date(Date.now() + 60 * 60 * 1000);
  }

  await user.save();
};

const resetFailedAttempts = async (user) => {
  user.failedAttempts = 0;
  user.lockUntil = null;
  await user.save();
};

const createSession = async (user, req, res) => {
  // Revoke previous session
  if (user.activeSessionId) {
    await Session.findByIdAndUpdate(
      user.activeSessionId,
      {
        isActive: false,
        revokedAt: new Date()
      }
    );
  }

  const session = await Session.create({
    userId: user._id,
    deviceInfo: req.get("user-agent") || "Unknown",
    token: "pending",
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  });

  const token = jwt.sign(
    {
      userId: user._id,
      sessionId: session._id
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  session.token = tokenHash;
  await session.save();

  user.activeSessionId = session._id;
  await user.save();

  res.cookie("authToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};

exports.sendLoginOTP = async (req, res) => {
  try {
    const { emailOrPhone } = req.body;

    if (!emailOrPhone) {
      return res.status(400).json({
        message: "Email or phone is required"
      });
    }

    const user = await User.findOne({
      $or: [
        { email: emailOrPhone.toLowerCase().trim() },
        { phone: emailOrPhone.trim() }
      ]
    });

    // Avoid revealing whether an account exists
    if (!user) {
      return res.status(200).json({
        message: "If the account is eligible, a verification code will be sent."
      });
    }

    if (isAccountLocked(user)) {
      return res.status(423).json({
        message: "Account temporarily locked. Try again later."
      });
    }

    if (!user.email) {
      return res.status(400).json({
        message: "Email delivery is not configured for this phone account."
      });
    }

    const otp = generateOTP();

    await OTP.updateMany(
      { userId: user._id, used: false },
      { used: true }
    );

    await OTP.create({
      userId: user._id,
      otpHash: hashOTP(otp),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });

    await sendOTPEmail(user.email, otp);

    res.status(200).json({
      message: "Verification code sent to your registered email."
    });

  } catch (error) {
    console.error("Send OTP Error:", error);

    res.status(500).json({
      message: "Unable to send verification code"
    });
  }
};

exports.loginWithPassword = async (req, res) => {
  try {
    const { emailOrPhone, password } = req.body;

    if (!emailOrPhone || !password) {
      return res.status(400).json({
        message: "Email/phone and password are required"
      });
    }

    const identifier = emailOrPhone.trim();

    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { phone: identifier }
      ]
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    if (isAccountLocked(user)) {
      return res.status(423).json({
        message: "Account locked. Try again after one hour."
      });
    }


    const isMatch = await require("bcryptjs").compare(
      password,
      user.password
    );

    if (!isMatch) {
      await recordFailedAttempt(user);

      return res.status(401).json({
        message: "Invalid credentials",
        remainingAttempts: Math.max(0, 5 - user.failedAttempts),
        locked: user.failedAttempts >= 5
      });
    }

    await resetFailedAttempts(user);

    await createSession(user, req, res);

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        surname: user.surname,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Password Login Error:", error);

    res.status(500).json({
      message: "Login failed"
    });
  }
};

exports.loginWithOTP = async (req, res) => {
  try {
    const { emailOrPhone, otp } = req.body;

    if (!emailOrPhone || !/^\d{6}$/.test(otp || "")) {
      return res.status(400).json({
        message: "Valid email/phone and 6-digit OTP are required"
      });
    }

    const identifier = emailOrPhone.trim();

    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { phone: identifier }
      ]
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    if (isAccountLocked(user)) {
      return res.status(423).json({
        message: "Account locked. Try again after one hour."
      });
    }

    const otpRecord = await OTP.findOne({
      userId: user._id,
      used: false,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        message: "OTP expired or not found. Request a new code."
      });
    }

    if (otpRecord.attempts >= 5) {
      return res.status(429).json({
        message: "Too many OTP attempts. Request a new code."
      });
    }

    const enteredHash = hashOTP(otp);

    const expected = Buffer.from(otpRecord.otpHash, "hex");
    const received = Buffer.from(enteredHash, "hex");

    const isValid =
      expected.length === received.length &&
      crypto.timingSafeEqual(expected, received);

    if (!isValid) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      await recordFailedAttempt(user);

      return res.status(401).json({
        message: "Invalid verification code"
      });
    }

    otpRecord.used = true;
    await otpRecord.save();

    await resetFailedAttempts(user);

    await createSession(user, req, res);

    res.status(200).json({
      message: "OTP login successful",
   
    });

  } catch (error) {
    console.error("OTP Login Error:", error);

    res.status(500).json({
      message: "OTP login failed"
    });
  }

};

exports.registerUser = async (req, res) => {
  try {
    const {
      email,
      phone,
      surname,
      dob,
      password
    } = req.body;

    // Required fields validation
    if (!surname || !dob || !password) {
      return res.status(400).json({
        message: "Surname, date of birth and password are required"
      });
    }

    const normalizedEmail = email
      ? email.trim().toLowerCase()
      : undefined;

    const normalizedPhone = phone
      ? phone.trim()
      : undefined;

    // At least email or phone required
    if (!normalizedEmail && !normalizedPhone) {
      return res.status(400).json({
        message: "Email or phone is required"
      });
    }

    // Email is required for email OTP verification
    if (!normalizedEmail) {
      return res.status(400).json({
        message: "Please register with an email address"
      });
    }

    // Check existing account
    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        ...(normalizedPhone
          ? [{ phone: normalizedPhone }]
          : [])
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email or phone already registered"
      });
    }

    // Hash password
    const bcrypt = require("bcryptjs");

    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      email: normalizedEmail,
      phone: normalizedPhone,
      surname: surname.trim(),
      dob,
      password: hashedPassword,
      isVerified: true
    });

    // Generate signup verification OTP
    const otp = generateOTP();

    await OTP.create({
      userId: user._id,
      otpHash: hashOTP(otp),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });

    // Send OTP to registered email
    await sendOTPEmail(user.email, otp);

    return res.status(201).json({
      message: "Account created. Verification code sent to your email.",
      userId: user._id
    });

  } catch (error) {
    console.error("Signup Error:", error);

    return res.status(500).json({
      message: "Signup failed. Please try again."
    });
  }
};

exports.verifySignupOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !/^\d{6}$/.test(otp || "")) {
      return res.status(400).json({
        message: "Email and valid 6-digit OTP are required"
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (user.isVerified) {
      return res.status(200).json({
        message: "Account already verified"
      });
    }

    const otpRecord = await OTP.findOne({
      userId: user._id,
      used: false,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        message: "OTP expired or not found. Please register again or request a new code."
      });
    }

    if (otpRecord.attempts >= 5) {
      return res.status(429).json({
        message: "Too many attempts. Request a new code."
      });
    }

    const enteredHash = hashOTP(otp);

    const expected = Buffer.from(
      otpRecord.otpHash,
      "hex"
    );

    const received = Buffer.from(
      enteredHash,
      "hex"
    );

    const isValid =
      expected.length === received.length &&
      crypto.timingSafeEqual(expected, received);

    if (!isValid) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(401).json({
        message: "Invalid verification code"
      });
    }

    otpRecord.used = true;
    await otpRecord.save();

    user.isVerified = true;
    await user.save();

    return res.status(200).json({
      message: "Email verified successfully. You can now login."
    });

  } catch (error) {
    console.error("Signup OTP Verification Error:", error);

    return res.status(500).json({
      message: "OTP verification failed"
    });
  }
};

exports.logout = async (req, res) => {
  try {
    const token = req.cookies.sessionToken;

    if (token) {
      const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

      await Session.findOneAndUpdate(
        { sessionToken: hashedToken },
        { isActive: false }
      );
    }

    res.clearCookie("sessionToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful"
    });

  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Logout failed"
    });
  }
};


