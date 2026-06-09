/*
 * Authentication Routes
 * Public endpoints for user registration and login.
 */

const express = require("express");
const router = express.Router();

const { register, login, changePassword } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

/* POST - Register a new user */
router.post("/register", register);

/* POST - Login existing user or admin */
router.post("/login", login);

/* POST - Change user password (requires authentication) */
router.post("/change-password", authMiddleware, changePassword);

module.exports = router;
