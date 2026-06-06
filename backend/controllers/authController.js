const authService = require("../services/authService");

// REGISTER CONTROLLER
exports.register = async (req, res) => {
  try {
    // Pass the body data directly to the service layer
    const result = await authService.registerUser(req.body);

    // Send back the success response
    return res.status(201).json(result);
  } catch (error) {
    // Catch any business layer validation errors or system errors
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};

// LOGIN CONTROLLER
exports.login = async (req, res) => {
  try {
    // Pass credentials to the service layer. Admin login is handled in the
    // service using ADMIN_EMAIL and ADMIN_PASSWORD from .env.
    const result = await authService.loginUser(req.body);

    // Send back the success response
    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};
