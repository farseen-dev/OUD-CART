const express = require("express");
const { createOrder, listMyOrders, getOrderById, cancelOrder, requestOrderReturn } = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.post("/", createOrder);
router.get("/mine", listMyOrders);
router.patch("/:id/cancel", cancelOrder);
router.patch("/:id/return", requestOrderReturn);
router.get("/:id", getOrderById);

module.exports = router;
