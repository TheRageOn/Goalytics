const User = require("../model/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// Internal helper validation functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{6,}$/;
  return passwordRegex.test(password);
};

/**
 * Business logic for user registration
 */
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

  if (email === process.env.ADMIN_EMAIL) {
    throw { status: 400, message: "Admin email is reserved" };
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw { status: 400, message: "User already exists" };
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Save to database
  const user = await User.create({
    fullName,
    email,
    gender,
    password: hashedPassword,
  });

  // Generate token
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

/**
 * Business logic for user login
 */
exports.loginUser = async ({ email, password }) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  // Admin login is backed by env variables. If admin does not exist in DB,
  // create the admin account on first successful login.
  let user = await User.findOne({ email });
  if (!user) {
    if (email === adminEmail && password === adminPassword) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      user = await User.create({
        fullName: "Admin",
        email,
        gender: "other",
        password: hashedPassword,
        role: "Admin",
      });
    } else {
      throw { status: 404, message: "User not found" };
    }
  }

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
