const crypto = require("crypto");

const generateOTP = require("../utils/generateOTP");

const createOTP = () => {
  const otp = generateOTP();

  const otpHash = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");

  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  return {
    otp,
    otpHash,
    expiresAt
  };
};

const verifyOTP = (enteredOTP, storedHash) => {
  const enteredHash = crypto
    .createHash("sha256")
    .update(enteredOTP)
    .digest("hex");

  const a = Buffer.from(enteredHash, "hex");
  const b = Buffer.from(storedHash, "hex");

  return (
    a.length === b.length &&
    crypto.timingSafeEqual(a, b)
  );
};

module.exports = { createOTP, verifyOTP };