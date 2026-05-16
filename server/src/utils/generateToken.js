const jwt = require("jsonwebtoken");

function generateToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      email: user.email,
    },
    process.env.JWT_SECRET || "luxury-secret",
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );
}

module.exports = { generateToken };
