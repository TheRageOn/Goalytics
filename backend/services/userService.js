const User = require("../model/User");
const Prediction = require("../model/Prediction");
const bcrypt = require("bcryptjs");

// Fetch all non-admin users
exports.getAllUsers = async () => {
  const users = await User.find({
    role: { $in: ["User", null] },
    email: { $ne: process.env.ADMIN_EMAIL },
  })
    .select("-password")
    .sort({ createdAt: -1 });
  return users;
};

// Create a new user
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

// Update an existing user by ID
exports.updateUser = async (
  id,
  { fullName, email, password, gender, totalPoints, role },
) => {
  const user = await User.findById(id);
  if (!user) throw { status: 404, message: "User not found." };

  // Check email isn't taken by someone else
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

  // Only re-hash if a new password was provided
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

// Delete a user and all their predictions
exports.deleteUser = async (id) => {
  const user = await User.findById(id);
  if (!user) throw { status: 404, message: "User not found." };

  await Prediction.deleteMany({ user: id });
  await User.findByIdAndDelete(id);
};
