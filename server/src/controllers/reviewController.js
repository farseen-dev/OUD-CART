const Product = require("../models/Product");
const Review = require("../models/Review");
const { isDatabaseConnected } = require("../config/db");
const { makeId, productRecords, reviews } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");

const listReviewsByProduct = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const items = await Review.find({ product: req.params.productId }).populate("user", "name");
    return res.json({ success: true, reviews: items });
  }

  const items = reviews
    .filter((item) => item.product === req.params.productId)
    .map((item) => ({ ...item, user: { _id: item.user, name: "Verified Client" } }));
  res.json({ success: true, reviews: items });
});

const createReview = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const review = await Review.create({
      ...req.body,
      user: req.user._id,
      verifiedPurchase: true,
    });
    const productReviews = await Review.find({ product: req.body.product });
    const average = productReviews.reduce((sum, item) => sum + item.rating, 0) / productReviews.length;
    await Product.findByIdAndUpdate(req.body.product, {
      rating: Number(average.toFixed(1)),
      reviewsCount: productReviews.length,
      $push: { reviews: review._id },
    });
    return res.status(201).json({ success: true, review });
  }

  const review = {
    _id: makeId("review"),
    ...req.body,
    user: req.user._id,
    verifiedPurchase: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  reviews.unshift(review);
  const productReviews = reviews.filter((item) => item.product === req.body.product);
  const product = productRecords.find((item) => item._id === req.body.product);
  if (product) {
    product.reviewsCount = productReviews.length;
    product.rating = Number(
      (productReviews.reduce((sum, item) => sum + item.rating, 0) / productReviews.length).toFixed(1),
    );
  }
  res.status(201).json({ success: true, review });
});

module.exports = { listReviewsByProduct, createReview };
