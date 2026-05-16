const { storefront } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");

const getHomeConfig = asyncHandler(async (_req, res) => {
  res.json({ success: true, config: storefront.homeConfig });
});

const submitContact = asyncHandler(async (req, res) => {
  const inquiry = {
    _id: `contact_${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString(),
  };
  storefront.contacts.unshift(inquiry);
  res.status(201).json({ success: true, message: "Inquiry received", inquiry });
});

const subscribeNewsletter = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!email) {
    const error = new Error("Email is required");
    error.statusCode = 400;
    throw error;
  }

  if (!storefront.subscribers.includes(email)) {
    storefront.subscribers.unshift(email);
  }

  res.status(201).json({ success: true, message: "Subscribed successfully" });
});

module.exports = { getHomeConfig, submitContact, subscribeNewsletter };
