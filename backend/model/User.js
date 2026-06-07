/*
 * User Model
 * Defines user schema with authentication, role-based access, and points tracking.
 */

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    /* Gender values: male, female, or other */
    gender: {
      type: String,
      required: true,
      enum: ["male", "female", "other"],
    },

    password: {
      type: String,
      required: true,
    },

    /* User role: Admin or User (default) */
    role: {
      type: String,
      enum: ["Admin", "User"],
      default: "User",
    },

    /* Total points accumulated from correct predictions */
    totalPoints: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("User", userSchema);
