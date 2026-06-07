/*
 * Authentication Routes
 * Public endpoints for user registration and login.
 */

const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");

/* POST - Register a new user */
router.post("/register", register);

/* POST - Login existing user or admin */
router.post("/login", login);

module.exports = router;
