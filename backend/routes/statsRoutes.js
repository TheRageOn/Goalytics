/*
 * Statistics Routes
 * Dashboard statistics endpoints for users and admins.
 */

const express = require("express");
const router = express.Router();
const {
  getUserDashboardStats,
  getAdminDashboardStats,
} = require("../controllers/statsController");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

/* GET - User dashboard stats (authenticated) */
router.get("/user/dashboard", protect, getUserDashboardStats);

/* GET - Admin dashboard stats (admin only) */
router.get("/admin/dashboard", protect, adminOnly, getAdminDashboardStats);

module.exports = router;
