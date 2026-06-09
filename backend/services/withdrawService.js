/*
 * Withdrawal Service
 * Handles withdrawal requests, validation, and processing.
 */

const User = require("../model/User");
const Withdraw = require("../model/Withdraw");

/* Withdrawal tiers: points to rupees conversion */
const WITHDRAWAL_TIERS = [
  { points: 300, rupees: 100 },
  { points: 500, rupees: 300 },
];

/* Get available withdrawal options for a user */
exports.getWithdrawalOptions = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw { status: 404, message: "User not found" };
  }

  const availableOptions = WITHDRAWAL_TIERS.filter(
    (tier) => user.totalPoints >= tier.points
  );

  return {
    currentPoints: user.totalPoints,
    availableOptions,
    allTiers: WITHDRAWAL_TIERS,
  };
};

/* Create a withdrawal request */
exports.createWithdrawal = async (
  userId,
  { pointsWithdrawn, esewaId, accountHolderName }
) => {
  /* Validate Esewa ID (10 digit phone number) */
  if (!esewaId || !/^\d{10}$/.test(esewaId)) {
    throw {
      status: 400,
      message: "Esewa ID must be a valid 10-digit phone number",
    };
  }

  /* Validate account holder name */
  if (!accountHolderName || accountHolderName.trim().length < 2) {
    throw {
      status: 400,
      message: "Account holder name must be at least 2 characters",
    };
  }

  /* Find user and validate points */
  const user = await User.findById(userId);

  if (!user) {
    throw { status: 404, message: "User not found" };
  }

  if (user.totalPoints < pointsWithdrawn) {
    throw {
      status: 400,
      message: "Insufficient points for withdrawal",
    };
  }

  /* Validate withdrawal tier */
  const selectedTier = WITHDRAWAL_TIERS.find(
    (tier) => tier.points === pointsWithdrawn
  );

  if (!selectedTier) {
    throw {
      status: 400,
      message: "Invalid withdrawal amount",
    };
  }

  /* Create withdrawal request */
  const withdraw = await Withdraw.create({
    userId,
    pointsWithdrawn,
    amountInRupees: selectedTier.rupees,
    esewaId,
    accountHolderName,
    status: "pending",
  });

  /* Deduct points from user */
  user.totalPoints -= pointsWithdrawn;
  await user.save();

  return {
    message: "Withdrawal request created successfully",
    withdrawal: {
      id: withdraw._id,
      pointsWithdrawn: withdraw.pointsWithdrawn,
      amountInRupees: withdraw.amountInRupees,
      status: withdraw.status,
      createdAt: withdraw.createdAt,
    },
  };
};

/* Get user's withdrawal history */
exports.getUserWithdrawals = async (userId) => {
  const withdrawals = await Withdraw.find({ userId }).sort({
    createdAt: -1,
  });

  return {
    withdrawals,
  };
};

/* Get withdrawal by ID */
exports.getWithdrawalById = async (withdrawalId) => {
  const withdrawal = await Withdraw.findById(withdrawalId);

  if (!withdrawal) {
    throw { status: 404, message: "Withdrawal not found" };
  }

  return withdrawal;
};

/* Get all pending withdrawals (admin only) */
exports.getPendingWithdrawals = async () => {
  const withdrawals = await Withdraw.find({ status: "pending" })
    .populate("userId", "fullName email totalPoints")
    .sort({ createdAt: -1 });

  return {
    withdrawals,
    count: withdrawals.length,
  };
};

/* Get all withdrawals with filters (admin only) */
exports.getAllWithdrawals = async (status = null, page = 1, limit = 10) => {
  let query = {};

  if (status) {
    query.status = status;
  }

  const skip = (page - 1) * limit;

  const withdrawals = await Withdraw.find(query)
    .populate("userId", "fullName email totalPoints")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Withdraw.countDocuments(query);

  return {
    withdrawals,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

/* Get withdrawal details with user info (admin only) */
exports.getWithdrawalDetails = async (withdrawalId) => {
  const withdrawal = await Withdraw.findById(withdrawalId).populate(
    "userId",
    "fullName email totalPoints"
  );

  if (!withdrawal) {
    throw { status: 404, message: "Withdrawal not found" };
  }

  return {
    withdrawal,
  };
};

/* Update withdrawal status to completed (admin only) */
exports.completeWithdrawal = async (withdrawalId) => {
  const withdrawal = await Withdraw.findById(withdrawalId);

  if (!withdrawal) {
    throw { status: 404, message: "Withdrawal not found" };
  }

  /* Cannot update non-pending withdrawals */
  if (withdrawal.status !== "pending") {
    throw {
      status: 400,
      message: `Cannot update withdrawal with status: ${withdrawal.status}`,
    };
  }

  /* Mark as completed */
  withdrawal.status = "completed";
  await withdrawal.save();

  return {
    message: "Withdrawal marked as completed",
    withdrawal,
  };
};
