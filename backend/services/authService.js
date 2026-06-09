/*
 * Authentication Service
 * Handles user registration and login logic including validation, password hashing, and JWT token generation.
 * Admin account creation is triggered on first successful login using ADMIN_EMAIL and ADMIN_PASSWORD.
 */

const User = require("../model/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

/* Validate email format */
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/* Validate password strength: min 6 chars, uppercase, lowercase, digit, special char */
const validatePassword = (password) => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{6,}$/;
  return passwordRegex.test(password);
};

/* Register a new user with email, password, name, and gender */
exports.registerUser = async ({ fullName, email, gender, password }) => {
  if (!validateEmail(email)) {
    throw { status: 400, message: "Invalid email format" };
  }

  if (!validatePassword(password)) {
    throw {
      status: 400,
      message:
        "Password must contain at least one uppercase letter, one number and one special character",
    };
  }

  /* Prevent registration with reserved admin email */
  if (email === process.env.ADMIN_EMAIL) {
    throw { status: 400, message: "Admin email is reserved" };
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw { status: 400, message: "User already exists" };
  }

  /* Hash password and save new user */
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    fullName,
    email,
    gender,
    password: hashedPassword,
  });

  const token = generateToken(user._id);

  return {
    message: "Registration successful",
    user: {
      id: user._id,
      name: user.fullName,
      email: user.email,
      role: user.role || "User",
    },
    token,
  };
};

/* Login user with email/password or auto-create admin on first successful admin login */
exports.loginUser = async ({ email, password }) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  let user = await User.findOne({ email });

  /* Create admin account on first successful admin login */
  if (!user) {
    if (email === adminEmail && password === adminPassword) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      user = await User.create({
        fullName: "Admin",
        email,
        gender: "male",
        password: hashedPassword,
        role: "Admin",
      });
    } else {
      throw { status: 404, message: "User not found" };
    }
  }

  /*
   * Change user password.
   * Requires current password verification and strong password validation.
   */
  exports.changePassword = async (
    userId,
    { currentPassword, newPassword, confirmPassword },
  ) => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      throw {
        status: 400,
        message: "All password fields are required",
      };
    }

    /* Verify new password matches confirmation */
    if (newPassword !== confirmPassword) {
      throw {
        status: 400,
        message: "New password and confirm password do not match",
      };
    }

    /* Validate password strength */
    if (!validatePassword(newPassword)) {
      throw {
        status: 400,
        message:
          "Password must contain at least one uppercase letter, one number and one special character",
      };
    }

    const user = await User.findById(userId);

    if (!user) {
      throw {
        status: 404,
        message: "User not found",
      };
    }

    /* Verify current password */
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      throw {
        status: 401,
        message: "Current password is incorrect",
      };
    }

    /* Prevent reusing existing password */
    const samePassword = await bcrypt.compare(newPassword, user.password);

    if (samePassword) {
      throw {
        status: 400,
        message: "New password must be different from current password",
      };
    }

    /* Hash and save new password */
    const salt = await bcrypt.genSalt(10);

    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;

    await user.save();

    return {
      message: "Password changed successfully",
    };
  };

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw { status: 401, message: "Invalid password" };
  }

  const token = generateToken(user._id);

  return {
    message: "Login successful",
    user: {
      id: user._id,
      name: user.fullName,
      email: user.email,
      role: user.role || "User",
      points: user.totalPoints,
    },
    token,
  };
};
