const express = require("express");
const { getProfile, updateProfile, toggleWishlist } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.patch("/wishlist/:productId", toggleWishlist);

module.exports = router;
