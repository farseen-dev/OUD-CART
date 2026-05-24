const Order = require("../models/Order");
const Product = require("../models/Product");
const Storefront = require("../models/Storefront");
const User = require("../models/User");
const { isDatabaseConnected } = require("../config/db");
const { orders, productRecords, storefront, users } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");

const allowedOrderStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];
const allowedRefundStatuses = ["none", "requested", "approved", "refunded", "rejected"];

function isRevenueEligibleOrder(order = {}) {
  const orderStatus = String(order.orderStatus || "").toLowerCase();
  const refundStatus = String(order.refundStatus || "").toLowerCase();

  if (["cancelled", "returned"].includes(orderStatus)) {
    return false;
  }

  if (["requested", "approved", "refunded"].includes(refundStatus)) {
    return false;
  }

  return true;
}

const getDashboardAnalytics = asyncHandler(async (_req, res) => {
  if (isDatabaseConnected()) {
    const [usersCount, productsCount, ordersCount, revenue, recentOrders] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        {
          $match: {
            orderStatus: { $nin: ["cancelled", "returned"] },
            refundStatus: { $nin: ["requested", "approved", "refunded"] },
          },
        },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5).populate("user", "name email"),
    ]);

    return res.json({
      success: true,
      analytics: {
        usersCount,
        productsCount,
        ordersCount,
        revenue: revenue[0]?.total || 0,
        recentOrders,
      },
    });
  }

  const revenue = orders
    .filter(isRevenueEligibleOrder)
    .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

  res.json({
    success: true,
    analytics: {
      usersCount: users.length,
      productsCount: productRecords.length,
      ordersCount: orders.length,
      revenue,
      recentOrders: orders.slice(0, 5).map((order) => ({
        ...order,
        user: users.find((user) => user._id === order.user),
      })),
    },
  });
});

const listOrders = asyncHandler(async (_req, res) => {
  if (isDatabaseConnected()) {
    const items = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
    return res.json({ success: true, orders: items });
  }

  const hydrated = orders.map((order) => ({
    ...order,
    user: users.find((user) => user._id === order.user),
  }));
  res.json({ success: true, orders: hydrated });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const status = allowedOrderStatuses.includes(req.body.status) ? req.body.status : "pending";
  const refundStatus = allowedRefundStatuses.includes(req.body.refundStatus) ? req.body.refundStatus : "none";
  const trackingNumber = String(req.body.trackingNumber || "").trim();

  if (isDatabaseConnected()) {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: status, trackingNumber, refundStatus },
      { new: true, runValidators: true },
    ).populate("user", "name email");
    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }
    return res.json({ success: true, order });
  }

  const order = orders.find((item) => item._id === req.params.id);
  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }
  order.orderStatus = status;
  order.trackingNumber = trackingNumber;
  order.refundStatus = refundStatus;
  order.updatedAt = new Date().toISOString();
  res.json({ success: true, order });
});

const listUsers = asyncHandler(async (_req, res) => {
  if (isDatabaseConnected()) {
    const items = await User.find().select("-password").sort({ createdAt: -1 });
    return res.json({ success: true, users: items });
  }

  const safeUsers = users.map(({ password, ...user }) => user);
  res.json({ success: true, users: safeUsers });
});

const deleteUser = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }
    await Order.deleteMany({ user: req.params.id });
    return res.json({ success: true, message: "User deleted" });
  }

  const index = users.findIndex((item) => item._id === req.params.id);
  if (index === -1) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }
  users.splice(index, 1);
  for (let orderIndex = orders.length - 1; orderIndex >= 0; orderIndex -= 1) {
    if (orders[orderIndex].user === req.params.id) {
      orders.splice(orderIndex, 1);
    }
  }
  res.json({ success: true, message: "User deleted" });
});

const updateUserBlockStatus = asyncHandler(async (req, res) => {
  const isBlocked = Boolean(req.body.isBlocked);

  if (isDatabaseConnected()) {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked },
      { new: true, runValidators: true },
    ).select("-password");

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    return res.json({ success: true, user });
  }

  const user = users.find((item) => item._id === req.params.id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  user.isBlocked = isBlocked;
  user.updatedAt = new Date().toISOString();
  const { password, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
});

const getUserOrderSummary = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }
    const userOrders = await Order.find({ user: req.params.id }).sort({ createdAt: -1 }).limit(5);
    const totals = await Order.aggregate([
      {
        $match: {
          user: user._id,
          orderStatus: { $nin: ["cancelled", "returned"] },
          refundStatus: { $nin: ["requested", "approved", "refunded"] },
        },
      },
      { $group: { _id: "$user", totalSpend: { $sum: "$totalAmount" }, totalOrders: { $sum: 1 } } },
    ]);
    return res.json({
      success: true,
      summary: {
        user,
        totalOrders: totals[0]?.totalOrders || 0,
        totalSpend: totals[0]?.totalSpend || 0,
        recentOrders: userOrders,
      },
    });
  }

  const user = users.find((item) => item._id === req.params.id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }
  const userOrders = orders.filter((item) => item.user === req.params.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const { password, ...safeUser } = user;
  res.json({
    success: true,
      summary: {
        user: safeUser,
        totalOrders: userOrders.length,
        totalSpend: userOrders
          .filter(isRevenueEligibleOrder)
          .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0),
        recentOrders: userOrders.slice(0, 5),
      },
    });
});

function normalizeHomeConfigPayload(body = {}) {
  const normalized = {};

  if ("heroTitle" in body) normalized.heroTitle = String(body.heroTitle || "").trim();
  if ("heroSubtitle" in body) normalized.heroSubtitle = String(body.heroSubtitle || "").trim();
  if ("heroVideoUrl" in body) normalized.heroVideoUrl = String(body.heroVideoUrl || "").trim();
  if ("heroPosterUrl" in body) normalized.heroPosterUrl = String(body.heroPosterUrl || "").trim();
  if ("legacySectionImage" in body) normalized.legacySectionImage = String(body.legacySectionImage || "").trim();
  if ("originalCollectionImage" in body) normalized.originalCollectionImage = String(body.originalCollectionImage || "").trim();
  if ("inspiredCollectionImage" in body) normalized.inspiredCollectionImage = String(body.inspiredCollectionImage || "").trim();
  if ("featuredSlugs" in body) {
    normalized.featuredSlugs = Array.isArray(body.featuredSlugs)
      ? body.featuredSlugs.map((item) => String(item || "").trim()).filter(Boolean)
      : [];
  }
  if ("heroSlides" in body) {
    normalized.heroSlides = Array.isArray(body.heroSlides)
      ? body.heroSlides
          .map((slide) => ({
            image: String(slide?.image || "").trim(),
            eyebrow: String(slide?.eyebrow || "").trim(),
            title: String(slide?.title || "").trim(),
            subtitle: String(slide?.subtitle || "").trim(),
          }))
          .filter((slide) => slide.image || slide.title || slide.subtitle || slide.eyebrow)
      : [];
  }

  return normalized;
}

const updateHomeConfig = asyncHandler(async (req, res) => {
  const payload = normalizeHomeConfigPayload(req.body);

  if (isDatabaseConnected()) {
    const settings = await Storefront.findOneAndUpdate(
      { key: "primary" },
      {
        $set: Object.fromEntries(
          Object.entries(payload).map(([key, value]) => [`homeConfig.${key}`, value]),
        ),
        $setOnInsert: { key: "primary" },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      },
    );

    return res.json({
      success: true,
      message: "Homepage content saved",
      config: settings.homeConfig || {},
    });
  }

  storefront.homeConfig = {
    ...storefront.homeConfig,
    ...payload,
  };

  res.json({
    success: true,
    message: "Homepage content saved",
    config: storefront.homeConfig,
  });
});

module.exports = {
  getDashboardAnalytics,
  listOrders,
  updateOrderStatus,
  listUsers,
  deleteUser,
  updateUserBlockStatus,
  getUserOrderSummary,
  updateHomeConfig,
};
