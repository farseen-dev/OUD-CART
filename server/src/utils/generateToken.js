const jwt = require("jsonwebtoken");

function getJwtSecret() {
  return process.env.JWT_SECRET || "luxury-secret";
}

function getRefreshSecret() {
  return process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || "luxury-refresh-secret";
}

function generateAccessToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "15m" },
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      tokenType: "refresh",
    },
    getRefreshSecret(),
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d" },
  );
}

module.exports = { generateAccessToken, generateRefreshToken, getJwtSecret, getRefreshSecret };
