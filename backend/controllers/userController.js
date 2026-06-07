const userService = require("../services/userService");

// GET /api/users — all non-admin users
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

// POST /api/users — create a user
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

// PUT /api/users/:id — update a user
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

// DELETE /api/users/:id — delete user + all their predictions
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
