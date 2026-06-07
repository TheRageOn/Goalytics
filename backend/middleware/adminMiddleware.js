/*
 * Admin Middleware
 * Checks if authenticated user has admin role.
 */

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "Admin") {
    next();
  } else {
    res.status(403).json({ message: "Admin access only" });
  }
};

module.exports = adminOnly;
