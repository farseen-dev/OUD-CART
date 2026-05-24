const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { isDatabaseConnected } = require("../config/db");
const { users } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");

const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  const token =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : req.cookies.token;

  if (!token) {
    const error = new Error("Not authorized");
    error.statusCode = 401;
    throw error;
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET || "luxury-secret");
  } catch (_error) {
    const error = new Error("Invalid or expired token");
    error.statusCode = 401;
    throw error;
  }
  let user;

  if (isDatabaseConnected()) {
    user = await User.findById(decoded.userId).select("-password");
  } else {
    const memoryUser = users.find((item) => item._id === decoded.userId);
    if (memoryUser) {
      const { password, ...safeUser } = memoryUser;
      user = safeUser;
    }
  }

  if (!user) {
    const error = new Error("User no longer exists");
    error.statusCode = 401;
    throw error;
  }

  if (user.isBlocked) {
    const error = new Error("This account has been blocked");
    error.statusCode = 403;
    throw error;
  }

  req.user = user;
  next();
});

function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const error = new Error("Forbidden");
      error.statusCode = 403;
      return next(error);
    }
    return next();
  };
}

module.exports = { protect, authorize };
