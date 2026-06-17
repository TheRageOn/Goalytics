/*
 * Authentication Routes
 * Public endpoints for user registration and login.
 * Rate limited to prevent brute-force attacks.
 */

const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");

const { register, login, changePassword } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

/* Rate limiter: max 50 attempts per 15 minutes per IP */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { message: "Too many attempts. Please try again after 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === 'OPTIONS', // Skip rate limiting for preflight requests
  handler: (req, res) => {
    // Ensure CORS headers are set even on rate limit error
    res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.header('Access-Control-Allow-Credentials', 'true');
    res.status(429).json({ message: "Too many attempts. Please try again after 15 minutes." });
  }
});

/* POST - Register a new user */
router.post("/register", authLimiter, register);

/* POST - Login existing user or admin */
router.post("/login", authLimiter, login);

/* POST - Change user password (requires authentication) */
router.post("/change-password", authMiddleware, changePassword);

module.exports = router;
