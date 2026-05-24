const Order = require("../models/Order");
const { isDatabaseConnected } = require("../config/db");
const { makeId, orders, productRecords } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");

const cancellableStatuses = ["pending", "confirmed", "processing"];
const returnableStatuses = ["delivered"];

function normalizeStatus(value) {
  return String(value || "").toLowerCase();
}

function ensureActionableOrder(order, allowedStatuses, errorMessage) {
  const status = normalizeStatus(order?.orderStatus);
  if (!allowedStatuses.includes(status)) {
    const error = new Error(errorMessage);
    error.statusCode = 400;
    throw error;
  }
}

const createOrder = asyncHandler(async (req, res) => {
  const payloadItems = (req.body.items || []).map((item) => {
    const product = productRecords.find((entry) => entry._id === item.product);
    return {
      product: item.product,
      name: product?.title || item.name,
      image: product?.images?.[0] || item.image,
      purchaseType: item.purchaseType === "inspired" ? "inspired" : "original",
      purchaseLabel: item.purchaseLabel || "",
      sizeLabel: item.sizeLabel || "",
      quantity: Number(item.quantity || 1),
      price: Number(item.price || product?.price || 0),
    };
  });
  const subtotal = payloadItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxAmount = Number(req.body.taxAmount || 0);
  const shippingAmount = Number(req.body.shippingAmount || 0);
  const discountAmount = Number(req.body.discountAmount || 0);
  const shippingAddress = req.body.shippingAddress
    ? {
        name: req.body.shippingAddress.name || "",
        phone: req.body.shippingAddress.phone || "",
        fullAddress:
          req.body.shippingAddress.fullAddress ||
          req.body.shippingAddress.line1 ||
          "",
        city: req.body.shippingAddress.city || "",
        state: req.body.shippingAddress.state || "",
        zip: req.body.shippingAddress.zip || req.body.shippingAddress.postalCode || "",
        country: req.body.shippingAddress.country || "",
      }
    : {};

  if (isDatabaseConnected()) {
    const order = await Order.create({
      user: req.user._id,
      items: payloadItems,
      shippingAddress,
      paymentMethod: req.body.paymentMethod || "Razorpay",
      paymentStatus: "pending",
      orderStatus: "pending",
      refundStatus: "none",
      subtotal,
      taxAmount,
      shippingAmount,
      couponCode: req.body.couponCode || "",
      discountAmount,
      totalAmount: subtotal + taxAmount + shippingAmount - discountAmount,
      razorpayOrderId: req.body.razorpayOrderId || "",
      razorpayPaymentId: req.body.razorpayPaymentId || "",
      trackingNumber: req.body.trackingNumber || "",
    });
    return res.status(201).json({ success: true, order });
  }

  const order = {
    _id: makeId("order"),
    user: req.user._id,
    items: payloadItems,
    shippingAddress,
    paymentMethod: req.body.paymentMethod || "Razorpay",
    paymentStatus: "pending",
    orderStatus: "pending",
    refundStatus: "none",
    subtotal,
    taxAmount,
    shippingAmount,
    couponCode: req.body.couponCode || "",
    discountAmount,
    totalAmount: subtotal + taxAmount + shippingAmount - discountAmount,
    razorpayOrderId: req.body.razorpayOrderId || "",
    trackingNumber: req.body.trackingNumber || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  orders.unshift(order);
  res.status(201).json({ success: true, order });
});

const listMyOrders = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const items = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, orders: items });
  }

  res.json({
    success: true,
    orders: orders.filter((item) => item.user === req.user._id),
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  let order;

  if (isDatabaseConnected()) {
    order = await Order.findById(req.params.id).populate("user", "name email");
  } else {
    order = orders.find((item) => item._id === req.params.id && item.user === req.user._id);
  }

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }
  res.json({ success: true, order });
});

const cancelOrder = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }
    ensureActionableOrder(order, cancellableStatuses, "This order can no longer be cancelled");
    order.orderStatus = "cancelled";
    await order.save();
    return res.json({ success: true, order });
  }

  const order = orders.find((item) => item._id === req.params.id && item.user === req.user._id);
  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }
  ensureActionableOrder(order, cancellableStatuses, "This order can no longer be cancelled");
  order.orderStatus = "cancelled";
  order.updatedAt = new Date().toISOString();
  res.json({ success: true, order });
});

const requestOrderReturn = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }
    ensureActionableOrder(order, returnableStatuses, "Return requests are available after delivery");
    order.orderStatus = "returned";
    order.refundStatus = "requested";
    await order.save();
    return res.json({ success: true, order });
  }

  const order = orders.find((item) => item._id === req.params.id && item.user === req.user._id);
  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }
  ensureActionableOrder(order, returnableStatuses, "Return requests are available after delivery");
  order.orderStatus = "returned";
  order.refundStatus = "requested";
  order.updatedAt = new Date().toISOString();
  res.json({ success: true, order });
});

module.exports = { createOrder, listMyOrders, getOrderById, cancelOrder, requestOrderReturn };
