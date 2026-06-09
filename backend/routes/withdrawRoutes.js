/*
 * Withdrawal Routes
 * Endpoints for user withdrawals and admin management.
 */

const express = require("express");
const router = express.Router();

const {
  getWithdrawalOptions,
  createWithdrawal,
  getUserWithdrawals,
  getWithdrawalById,
  updateWithdrawalStatus,
  getPendingWithdrawals,
  getAllWithdrawals,
  getWithdrawalDetails,
} = require("../controllers/withdrawController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

/* User routes (requires authentication) */

/* GET - Get available withdrawal options for user */
router.get("/options", authMiddleware, getWithdrawalOptions);

/* POST - Create a withdrawal request */
router.post("/", authMiddleware, createWithdrawal);

/* GET - Get user's withdrawal history */
router.get("/history", authMiddleware, getUserWithdrawals);

/* Admin routes (requires admin authentication) */

/* GET - Get all pending withdrawals (admin only) */
router.get("/admin/pending", authMiddleware, adminMiddleware, getPendingWithdrawals);

/* GET - Get all withdrawals with filters (admin only) */
router.get("/admin/all", authMiddleware, adminMiddleware, getAllWithdrawals);

/* GET - Get withdrawal details (admin only) */
router.get("/admin/:id", authMiddleware, adminMiddleware, getWithdrawalDetails);

/* PUT - Update withdrawal status (admin only) */
router.put("/admin/:id/status", authMiddleware, adminMiddleware, updateWithdrawalStatus);

module.exports = router;
