/*
 * Authentication Controller
 * Handles user registration, login and password change requests.
 */

const authService = require("../services/authService");

/* Register a new user with validation */
exports.register = async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);

    return res.status(201).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};

/* Login user */
exports.login = async (req, res) => {
  try {
    const result = await authService.loginUser(req.body);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};

/* Change user password */
exports.changePassword = async (req, res) => {
  try {
    const result = await authService.changePassword(req.user.id, req.body);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};
