/*
 * User Controller
 * Manages user endpoints for retrieving, creating, updating, and deleting users.
 * Admin-only endpoints for user management, leaderboard accessible to all.
 */

const userService = require("../services/userService");

/* Get all non-admin users (admin only) */
exports.getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    return res.status(200).json({ data: users });
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || "Internal server error" });
  }
};

/* Create a new user (admin only) */
exports.createUser = async (req, res) => {
  try {
    const user = await userService.createUser(req.body);
    return res
      .status(201)
      .json({ message: "User created successfully.", data: user });
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || "Internal server error" });
  }
};

/* Update an existing user (admin only) */
exports.updateUser = async (req, res) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    return res
      .status(200)
      .json({ message: "User updated successfully.", data: user });
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || "Internal server error" });
  }
};

/* Delete user and all their predictions (admin only) */
exports.deleteUser = async (req, res) => {
  try {
    await userService.deleteUser(req.params.id);
    return res
      .status(200)
      .json({ message: "User and all related data deleted successfully." });
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || "Internal server error" });
  }
};

/* Get paginated leaderboard ranked by total points (public) */
exports.getLeaderboard = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100;
    
    const result = await userService.getLeaderboard(page, limit);
    return res.status(200).json({
      success: true,
      data: result.users,
      pagination: result.pagination,
    });
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || "Internal server error" });
  }
};
