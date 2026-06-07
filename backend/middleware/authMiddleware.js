/*
 * Authentication Middleware
 * Validates JWT tokens from Authorization header and attaches user to request object.
 */

const jwt = require("jsonwebtoken");
const User = require("../model/User");

const protect = async (req, res, next) => {
  let token;

  /* Extract token from Authorization header (Bearer scheme) */
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      /* Verify token and fetch user */
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");

      next();
    } catch (error) {
      res.status(401).json({
        message: "Not authorized",
      });
    }
  } else {
    res.status(401).json({
      message: "No token",
    });
  }
};

module.exports = protect;
