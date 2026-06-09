/*
 * Withdrawal Controller
 * Handles withdrawal request endpoints.
 */

const withdrawService = require("../services/withdrawService");

/* Get withdrawal options available for user */
exports.getWithdrawalOptions = async (req, res) => {
  try {
    const result = await withdrawService.getWithdrawalOptions(req.user.id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};

/* Create a withdrawal request */
exports.createWithdrawal = async (req, res) => {
  try {
    const result = await withdrawService.createWithdrawal(
      req.user.id,
      req.body
    );
    return res.status(201).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};

/* Get user's withdrawal history */
exports.getUserWithdrawals = async (req, res) => {
  try {
    const result = await withdrawService.getUserWithdrawals(req.user.id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};

/* Get withdrawal by ID */
exports.getWithdrawalById = async (req, res) => {
  try {
    const withdrawal = await withdrawService.getWithdrawalById(
      req.params.id
    );
    return res.status(200).json(withdrawal);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};

/* Update withdrawal status (admin only) */
exports.updateWithdrawalStatus = async (req, res) => {
  try {
    const result = await withdrawService.completeWithdrawal(req.params.id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};

/* Get all pending withdrawals (admin only) */
exports.getPendingWithdrawals = async (req, res) => {
  try {
    const result = await withdrawService.getPendingWithdrawals();
    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};

/* Get all withdrawals with filters (admin only) */
exports.getAllWithdrawals = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const result = await withdrawService.getAllWithdrawals(
      status || null,
      parseInt(page),
      parseInt(limit)
    );
    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};

/* Get withdrawal details (admin only) */
exports.getWithdrawalDetails = async (req, res) => {
  try {
    const result = await withdrawService.getWithdrawalDetails(req.params.id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Internal server error",
    });
  }
};
