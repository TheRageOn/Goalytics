/*
 * Statistics Controller
 * Provides dashboard statistics for users and admins.
 */

const User = require("../model/User");
const Match = require("../model/Match");
const Prediction = require("../model/Prediction");
const Withdraw = require("../model/Withdraw");

/**
 * GET /api/stats/user/dashboard
 * Get user dashboard statistics (authenticated)
 */
exports.getUserDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get fresh user data from database for real-time points
    const currentUser = await User.findById(userId).select("points");

    // Get user predictions
    const predictions = await Prediction.find({ user: userId }).populate(
      "match"
    );

    // Count unique matches predicted
    const uniqueMatches = new Set(predictions.map((p) => p.match?._id.toString())).size;

    // Get finished predictions with points
    const finishedPredictions = predictions.filter(
      (p) => p.match?.status === "Finished"
    );

    // Get next upcoming match (earliest date, not started, future date)
    const upcomingMatch = await Match.findOne({
      status: "NS",
      matchDate: { $gt: new Date() },
    })
      .sort({ matchDate: 1 })
      .limit(1);

    // Get top 5 leaderboard
    const topUsers = await User.find({ role: { $ne: "Admin" } })
      .sort({ points: -1 })
      .limit(5)
      .select("name points");

    // Get user's rank
    const usersAbove = await User.countDocuments({
      role: { $ne: "Admin" },
      points: { $gt: currentUser.points },
    });
    const userRank = usersAbove + 1;

    return res.status(200).json({
      success: true,
      data: {
        totalPoints: currentUser.points || 0,
        predictionsMade: uniqueMatches,
        finishedPredictions: finishedPredictions.length,
        upcomingMatch,
        topUsers,
        userRank,
      },
    });
  } catch (error) {
    console.error("Error fetching user dashboard stats:", error);
    return res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
};

/**
 * GET /api/stats/admin/dashboard
 * Get admin dashboard statistics (admin only)
 */
exports.getAdminDashboardStats = async (req, res) => {
  try {
    // Total users (exclude admins)
    const totalUsers = await User.countDocuments({ role: { $ne: "Admin" } });

    // Total matches
    const totalMatches = await Match.countDocuments();

    // Pending withdrawals
    const pendingWithdrawals = await Withdraw.countDocuments({
      status: "pending",
    });

    // Total predictions
    const totalPredictions = await Prediction.countDocuments();

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalMatches,
        totalPredictions,
        pendingWithdrawals,
      },
    });
  } catch (error) {
    console.error("Error fetching admin dashboard stats:", error);
    return res
      .status(500)
      .json({ message: "Failed to fetch admin dashboard stats" });
  }
};
