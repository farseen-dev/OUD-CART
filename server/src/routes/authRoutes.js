const express = require("express");
const { loginUser, registerUser, getMe, forgotPassword, verifyEmail, refreshAccessToken, logoutUser } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh", refreshAccessToken);
router.post("/logout", logoutUser);
router.post("/forgot-password", forgotPassword);
router.post("/verify-email", verifyEmail);
router.get("/me", protect, getMe);

module.exports = router;
