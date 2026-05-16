const express = require("express");
const { getWishlist, toggleWishlistItem } = require("../controllers/wishlistController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.get("/", getWishlist);
router.patch("/:productId", toggleWishlistItem);

module.exports = router;
