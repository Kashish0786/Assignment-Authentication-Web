

const express = require("express");

const router = express.Router();

const {
  sendLoginOTP,
  loginWithPassword,
  loginWithOTP,
  registerUser,
  verifySignupOTP,
  logout,

} = require("../controllers/authController");

router.post("/signup", registerUser);

router.post("/verify-signup-otp", verifySignupOTP);

router.post("/send-otp", sendLoginOTP);

router.post("/login", loginWithPassword);

router.post("/login-otp", loginWithOTP);

router.post("/logout", logout);

module.exports = router;