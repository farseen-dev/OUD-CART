const Category = require("../models/Category");
const { isDatabaseConnected } = require("../config/db");
const { asyncHandler } = require("../utils/asyncHandler");

const listCategories = asyncHandler(async (_req, res) => {
  if (!isDatabaseConnected()) {
    return res.json({ success: true, categories: [] });
  }

  const items = await Category.find().sort({ sortOrder: 1, createdAt: -1 });
  return res.json({ success: true, categories: items });
});

module.exports = { listCategories };
