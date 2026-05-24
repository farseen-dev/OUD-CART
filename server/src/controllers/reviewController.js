const Product = require("../models/Product");
const Review = require("../models/Review");
const { isDatabaseConnected } = require("../config/db");
const { makeId, productRecords, reviews } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");

async function syncProductReviewStats(productId) {
  if (!productId) return;

  if (isDatabaseConnected()) {
    const approvedReviews = await Review.find({ product: productId, approvalStatus: "approved" });
    const reviewsCount = approvedReviews.length;
    const rating = reviewsCount
      ? Number((approvedReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / reviewsCount).toFixed(1))
      : 0;

    await Product.findByIdAndUpdate(productId, {
      rating,
      reviewsCount,
      reviews: approvedReviews.map((item) => item._id),
    });
    return;
  }

  const approvedReviews = reviews.filter((item) => item.product === productId && item.approvalStatus === "approved");
  const product = productRecords.find((item) => item._id === productId);
  if (!product) return;

  product.reviewsCount = approvedReviews.length;
  product.rating = approvedReviews.length
    ? Number((approvedReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / approvedReviews.length).toFixed(1))
    : 0;
}

const listReviewsByProduct = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const items = await Review.find({ product: req.params.productId, approvalStatus: "approved" }).populate("user", "name");
    return res.json({ success: true, reviews: items });
  }

  const items = reviews
    .filter((item) => item.product === req.params.productId && item.approvalStatus === "approved")
    .map((item) => ({ ...item, user: { _id: item.user, name: "Verified Client" } }));
  res.json({ success: true, reviews: items });
});

const createReview = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const review = await Review.create({
      ...req.body,
      user: req.user._id,
      verifiedPurchase: true,
      approvalStatus: "pending",
    });
    await syncProductReviewStats(req.body.product);
    return res.status(201).json({ success: true, review });
  }

  const review = {
    _id: makeId("review"),
    ...req.body,
    user: req.user._id,
    verifiedPurchase: true,
    approvalStatus: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  reviews.unshift(review);
  await syncProductReviewStats(req.body.product);
  res.status(201).json({ success: true, review });
});

const listAdminReviews = asyncHandler(async (_req, res) => {
  if (isDatabaseConnected()) {
    const items = await Review.find()
      .populate("user", "name email")
      .populate("product", "title name slug")
      .sort({ createdAt: -1 });
    return res.json({ success: true, reviews: items });
  }

  const items = reviews
    .map((item) => ({
      ...item,
      user: productRecords.length ? { _id: item.user, name: "Verified Client", email: "client@noiroudh.com" } : null,
      product: productRecords.find((product) => product._id === item.product),
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ success: true, reviews: items });
});

const updateReviewApproval = asyncHandler(async (req, res) => {
  const nextStatus = req.body.approvalStatus === "approved" ? "approved" : "pending";

  if (isDatabaseConnected()) {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { approvalStatus: nextStatus },
      { new: true, runValidators: true },
    )
      .populate("user", "name email")
      .populate("product", "title name slug");

    if (!review) {
      const error = new Error("Review not found");
      error.statusCode = 404;
      throw error;
    }

    await syncProductReviewStats(review.product?._id || review.product);
    return res.json({ success: true, review });
  }

  const review = reviews.find((item) => item._id === req.params.id);
  if (!review) {
    const error = new Error("Review not found");
    error.statusCode = 404;
    throw error;
  }

  review.approvalStatus = nextStatus;
  review.updatedAt = new Date().toISOString();
  await syncProductReviewStats(review.product);

  res.json({
    success: true,
    review: {
      ...review,
      user: { _id: review.user, name: "Verified Client", email: "client@noiroudh.com" },
      product: productRecords.find((item) => item._id === review.product),
    },
  });
});

const deleteReview = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      const error = new Error("Review not found");
      error.statusCode = 404;
      throw error;
    }

    await syncProductReviewStats(review.product);
    return res.json({ success: true, message: "Review deleted" });
  }

  const index = reviews.findIndex((item) => item._id === req.params.id);
  if (index === -1) {
    const error = new Error("Review not found");
    error.statusCode = 404;
    throw error;
  }

  const [review] = reviews.splice(index, 1);
  await syncProductReviewStats(review.product);
  res.json({ success: true, message: "Review deleted" });
});

module.exports = { listReviewsByProduct, createReview, listAdminReviews, updateReviewApproval, deleteReview };
