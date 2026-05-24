const express = require("express");
const {
  getDashboardAnalytics,
  listOrders,
  updateOrderStatus,
  listUsers,
  deleteUser,
  updateUserBlockStatus,
  getUserOrderSummary,
  updateHomeConfig,
} = require("../controllers/adminController");
const { listAdminReviews, updateReviewApproval, deleteReview } = require("../controllers/reviewController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("admin"));
router.get("/analytics", getDashboardAnalytics);
router.get("/users", listUsers);
router.get("/users/:id/orders", getUserOrderSummary);
router.patch("/users/:id/block", updateUserBlockStatus);
router.delete("/users/:id", deleteUser);
router.get("/orders", listOrders);
router.patch("/orders/:id/status", updateOrderStatus);
router.get("/reviews", listAdminReviews);
router.patch("/reviews/:id", updateReviewApproval);
router.delete("/reviews/:id", deleteReview);
router.put("/home-config", updateHomeConfig);

module.exports = router;
