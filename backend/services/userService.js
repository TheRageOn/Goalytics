/*
 * User Service
 * Manages user CRUD operations, password hashing, and leaderboard ranking.
 * Excludes admin users from standard user queries.
 */

const User = require("../model/User");
const Prediction = require("../model/Prediction");
const bcrypt = require("bcryptjs");

/* Get all non-admin users */
exports.getAllUsers = async () => {
  const users = await User.find({
    role: { $in: ["User", null] },
    email: { $ne: process.env.ADMIN_EMAIL },
  })
    .select("-password")
    .sort({ createdAt: -1 });
  return users;
};

/* Create a new user with password hashing */
exports.createUser = async ({
  fullName,
  email,
  password,
  gender,
  totalPoints,
  role,
}) => {
  if (!fullName || !email || !password || !gender) {
    throw {
      status: 400,
      message: "Full Name, Email, Password and Gender are required.",
    };
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw { status: 400, message: "A user with this email already exists." };
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    fullName,
    email,
    password: hashedPassword,
    gender,
    totalPoints: totalPoints ?? 0,
    role: role || "User",
  });

  return {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    gender: user.gender,
    totalPoints: user.totalPoints,
    role: user.role,
    createdAt: user.createdAt,
  };
};

/* Update user by ID, optionally rehashing password if provided */
exports.updateUser = async (
  id,
  { fullName, email, password, gender, totalPoints, role },
) => {
  const user = await User.findById(id);
  if (!user) throw { status: 404, message: "User not found." };

  /* Prevent email conflicts with other users */
  if (email && email !== user.email) {
    const existing = await User.findOne({ email });
    if (existing)
      throw { status: 400, message: "This email is already in use." };
  }

  if (fullName !== undefined) user.fullName = fullName;
  if (email !== undefined) user.email = email;
  if (gender !== undefined) user.gender = gender;
  if (totalPoints !== undefined) user.totalPoints = Number(totalPoints);
  if (role !== undefined) user.role = role;

  /* Hash password only if a new one is provided */
  if (password && password.trim() !== "") {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
  }

  await user.save();

  return {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    gender: user.gender,
    totalPoints: user.totalPoints,
    role: user.role,
    createdAt: user.createdAt,
  };
};

/* Delete user and cascade delete all their predictions */
exports.deleteUser = async (id) => {
  const user = await User.findById(id);
  if (!user) throw { status: 404, message: "User not found." };

  await Prediction.deleteMany({ user: id });
  await User.findByIdAndDelete(id);
};

/* Get paginated leaderboard ranked by total points descending */
exports.getLeaderboard = async (page = 1, limit = 100) => {
  /* Validate and cap pagination parameters */
  if (page < 1) page = 1;
  if (limit < 1) limit = 1;
  if (limit > 500) limit = 500;

  const skip = (page - 1) * limit;

  /* Get total non-admin user count */
  const total = await User.countDocuments({
    role: { $in: ["User", null] },
    email: { $ne: process.env.ADMIN_EMAIL },
  });

  /* Fetch users sorted by points (desc) then name (asc) */
  const users = await User.find({
    role: { $in: ["User", null] },
    email: { $ne: process.env.ADMIN_EMAIL },
  })
    .select("fullName email totalPoints gender")
    .sort({ totalPoints: -1, fullName: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  /* Add rank to each user */
  const startRank = skip + 1;
  const usersWithRank = users.map((user, index) => ({
    ...user,
    rank: startRank + index,
  }));

  return {
    users: usersWithRank,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalUsers: total,
      usersPerPage: limit,
    },
  };
};
