/*
 * User Routes
 * Public leaderboard endpoint and admin endpoints for user management.
 */

const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getLeaderboard,
} = require("../controllers/userController");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

/* GET - Public leaderboard with pagination */
router.get("/leaderboard", getLeaderboard);

/* GET - All users (admin only) */
router.get("/", protect, adminOnly, getAllUsers);

/* POST - Create user (admin only) */
router.post("/", protect, adminOnly, createUser);

/* PUT - Update user by ID (admin only) */
router.put("/:id", protect, adminOnly, updateUser);

/* DELETE - Delete user and their predictions (admin only) */
router.delete("/:id", protect, adminOnly, deleteUser);

module.exports = router;
