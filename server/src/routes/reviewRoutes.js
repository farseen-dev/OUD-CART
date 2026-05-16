const express = require("express");
const { createReview, listReviewsByProduct } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/product/:productId", listReviewsByProduct);
router.post("/", protect, createReview);

module.exports = router;
