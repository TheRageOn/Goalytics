/*
 * Generate JWT Token Utility
 * Creates a JSON Web Token with 30-day expiration for user authentication.
 */

const jwt = require("jsonwebtoken");

const generateToken = (id) => {
  return jwt.sign(
    {
      id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "30d",
    },
  );
};

module.exports = generateToken;
