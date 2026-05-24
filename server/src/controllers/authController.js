const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { isDatabaseConnected } = require("../config/db");
const { makeId, users } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");
const jwt = require("jsonwebtoken");
const { generateAccessToken, generateRefreshToken, getRefreshSecret } = require("../utils/generateToken");

function getRefreshCookieOptions() {
  const maxAge = Number(process.env.JWT_REFRESH_COOKIE_MAX_AGE_MS || 30 * 24 * 60 * 60 * 1000);
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge,
    path: "/api/auth",
  };
}

function attachAuthCookies(res, user) {
  res.cookie("refreshToken", generateRefreshToken(user), getRefreshCookieOptions());
}

function clearAuthCookies(res) {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth",
  });
}

function buildAuthUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isBlocked: Boolean(user.isBlocked),
    isEmailVerified: user.isEmailVerified,
    wishlist: user.wishlist || [],
    addresses: user.addresses || [],
    settings: user.settings || {},
  };
}

async function findUserById(userId) {
  if (isDatabaseConnected()) {
    return User.findById(userId);
  }

  return users.find((item) => item._id === userId) || null;
}

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = email.toLowerCase();
  let user;

  if (isDatabaseConnected()) {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      const error = new Error("User already exists");
      error.statusCode = 409;
      throw error;
    }

    user = await User.create({
      name,
      email: normalizedEmail,
      password,
      emailVerificationToken: `verify_${Date.now()}`,
    });
  } else {
    const existingUser = users.find((item) => item.email === normalizedEmail);
    if (existingUser) {
      const error = new Error("User already exists");
      error.statusCode = 409;
      throw error;
    }

    user = {
      _id: makeId("user"),
      name,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role: "user",
      isBlocked: false,
      phone: "",
      avatar: "",
      isEmailVerified: false,
      emailVerificationToken: `verify_${Date.now()}`,
      wishlist: [],
      addresses: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    users.push(user);
  }

  const token = generateAccessToken(user);
  attachAuthCookies(res, user);

  res.status(201).json({
    success: true,
    token,
    user: buildAuthUser(user),
  });
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase();
  let user;
  let isValidPassword = false;

  if (isDatabaseConnected()) {
    user = await User.findOne({ email: normalizedEmail });
    isValidPassword = user ? await user.comparePassword(password) : false;
  } else {
    user = users.find((item) => item.email === normalizedEmail);
    isValidPassword = user ? await bcrypt.compare(password, user.password) : false;
  }

  if (!user || !isValidPassword) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }

  if (user.isBlocked) {
    const error = new Error("This account has been blocked");
    error.statusCode = 403;
    throw error;
  }

  const token = generateAccessToken(user);
  attachAuthCookies(res, user);

  res.json({
    success: true,
    token,
    user: buildAuthUser(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const normalizedEmail = String(req.body.email || "").toLowerCase();
  if (isDatabaseConnected()) {
    const user = await User.findOne({ email: normalizedEmail });
    if (user) {
      user.resetPasswordToken = `reset_${Date.now()}`;
      await user.save();
    }
  } else {
    const user = users.find((item) => item.email === normalizedEmail);
    if (user) {
      user.resetPasswordToken = `reset_${Date.now()}`;
    }
  }

  res.json({ success: true, message: "If the email exists, reset instructions have been prepared." });
});

const verifyEmail = asyncHandler(async (req, res) => {
  const token = req.body.token || req.params.token;
  if (isDatabaseConnected()) {
    const user = await User.findOne({ emailVerificationToken: token });
    if (!user) {
      const error = new Error("Invalid verification token");
      error.statusCode = 400;
      throw error;
    }
    user.isEmailVerified = true;
    user.emailVerificationToken = "";
    await user.save();
    return res.json({ success: true, message: "Email verified successfully" });
  }

  const user = users.find((item) => item.emailVerificationToken === token);
  if (!user) {
    const error = new Error("Invalid verification token");
    error.statusCode = 400;
    throw error;
  }
  user.isEmailVerified = true;
  user.emailVerificationToken = "";
  res.json({ success: true, message: "Email verified successfully" });
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

  if (!refreshToken) {
    const error = new Error("Refresh token missing");
    error.statusCode = 401;
    throw error;
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, getRefreshSecret());
  } catch (_error) {
    clearAuthCookies(res);
    const error = new Error("Invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }

  if (decoded.tokenType !== "refresh") {
    clearAuthCookies(res);
    const error = new Error("Invalid refresh token");
    error.statusCode = 401;
    throw error;
  }

  const user = await findUserById(decoded.userId);

  if (!user) {
    clearAuthCookies(res);
    const error = new Error("User no longer exists");
    error.statusCode = 401;
    throw error;
  }

  if (user.isBlocked) {
    clearAuthCookies(res);
    const error = new Error("This account has been blocked");
    error.statusCode = 403;
    throw error;
  }

  attachAuthCookies(res, user);

  res.json({
    success: true,
    token: generateAccessToken(user),
    user: buildAuthUser(user),
  });
});

const logoutUser = asyncHandler(async (_req, res) => {
  clearAuthCookies(res);
  res.json({ success: true, message: "Logged out" });
});

module.exports = { registerUser, loginUser, getMe, forgotPassword, verifyEmail, refreshAccessToken, logoutUser };
