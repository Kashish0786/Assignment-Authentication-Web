const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true
    },

    phone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },

    surname: {
      type: String,
      required: true
    },

    dob: {
      type: Date,
      required: true
    },

    password: {
      type: String,
      select: false
    },

    isVerified: {
      type: Boolean,
      default: false
    },

    failedAttempts: {
      type: Number,
      default: 0
    },

    lockUntil: {
      type: Date,
      default: null
    },

    activeSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      default: null
    },

    webAuthnCredentials: {
      type: Array,
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);