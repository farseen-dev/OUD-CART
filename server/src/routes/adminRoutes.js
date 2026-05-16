const express = require("express");
const {
  getDashboardAnalytics,
  listOrders,
  updateOrderStatus,
  listUsers,
  deleteUser,
  getUserOrderSummary,
  updateHomeConfig,
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("admin"));
router.get("/analytics", getDashboardAnalytics);
router.get("/users", listUsers);
router.get("/users/:id/orders", getUserOrderSummary);
router.delete("/users/:id", deleteUser);
router.get("/orders", listOrders);
router.patch("/orders/:id/status", updateOrderStatus);
router.put("/home-config", updateHomeConfig);

module.exports = router;
