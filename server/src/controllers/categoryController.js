const Category = require("../models/Category");
const { isDatabaseConnected } = require("../config/db");
const { categoryRecords, productRecords } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");

const listCategories = asyncHandler(async (_req, res) => {
  if (isDatabaseConnected()) {
    const items = await Category.find().sort({ sortOrder: 1, createdAt: -1 });
    return res.json({ success: true, categories: items });
  }

  const items = categoryRecords.map((category) => ({
    ...category,
    productCount: productRecords.filter((product) => {
      if (category.productType === "all") {
        return product.category === category.name;
      }
      return product.productType === category.productType || product.category === category.name;
    }).length,
  }));

  res.json({ success: true, categories: items });
});

module.exports = { listCategories };
