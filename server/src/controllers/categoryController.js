const Category = require("../models/Category");
const { isDatabaseConnected } = require("../config/db");
const { asyncHandler } = require("../utils/asyncHandler");
const { slugify } = require("../utils/slugify");
const { categoryRecords, makeId } = require("../data/memoryStore");

function normalizeCategoryPayload(body = {}) {
  return {
    name: String(body.name || "").trim(),
    description: String(body.description || "").trim(),
    image: String(body.image || "").trim(),
    featured: Boolean(body.featured),
    productType: ["all", "original", "inspired"].includes(body.productType) ? body.productType : "all",
    sortOrder: Number(body.sortOrder || 0),
  };
}

async function ensureUniqueCategorySlug(name, excludeId) {
  const baseSlug = slugify(name) || `category-${Date.now()}`;
  let candidate = baseSlug;
  let counter = 1;

  while (true) {
    if (isDatabaseConnected()) {
      const existing = await Category.findOne(
        excludeId ? { slug: candidate, _id: { $ne: excludeId } } : { slug: candidate },
      ).lean();
      if (!existing) {
        return candidate;
      }
    } else {
      const existing = categoryRecords.find((item) => item.slug === candidate && item._id !== excludeId);
      if (!existing) {
        return candidate;
      }
    }

    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }
}

const listCategories = asyncHandler(async (_req, res) => {
  if (!isDatabaseConnected()) {
    const items = [...categoryRecords].sort((a, b) => {
      const orderDiff = Number(a.sortOrder || 0) - Number(b.sortOrder || 0);
      if (orderDiff !== 0) {
        return orderDiff;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return res.json({ success: true, categories: items });
  }

  const items = await Category.find().sort({ sortOrder: 1, createdAt: -1 });
  return res.json({ success: true, categories: items });
});

const createCategory = asyncHandler(async (req, res) => {
  const payload = normalizeCategoryPayload(req.body);

  if (!payload.name) {
    const error = new Error("Category name is required");
    error.statusCode = 400;
    throw error;
  }

  const slug = await ensureUniqueCategorySlug(payload.name);

  if (!isDatabaseConnected()) {
    const category = {
      _id: makeId("category"),
      slug,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...payload,
    };
    categoryRecords.unshift(category);
    return res.status(201).json({ success: true, category });
  }

  const category = await Category.create({ ...payload, slug });
  return res.status(201).json({ success: true, category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const payload = normalizeCategoryPayload(req.body);

  if (!payload.name) {
    const error = new Error("Category name is required");
    error.statusCode = 400;
    throw error;
  }

  const slug = await ensureUniqueCategorySlug(payload.name, req.params.id);

  if (!isDatabaseConnected()) {
    const index = categoryRecords.findIndex((item) => item._id === req.params.id);
    if (index === -1) {
      const error = new Error("Category not found");
      error.statusCode = 404;
      throw error;
    }

    categoryRecords[index] = {
      ...categoryRecords[index],
      ...payload,
      slug,
      updatedAt: new Date().toISOString(),
    };
    return res.json({ success: true, category: categoryRecords[index] });
  }

  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { ...payload, slug },
    { new: true, runValidators: true },
  );
  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  return res.json({ success: true, category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  if (!isDatabaseConnected()) {
    const index = categoryRecords.findIndex((item) => item._id === req.params.id);
    if (index === -1) {
      const error = new Error("Category not found");
      error.statusCode = 404;
      throw error;
    }
    categoryRecords.splice(index, 1);
    return res.json({ success: true, message: "Category deleted" });
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  return res.json({ success: true, message: "Category deleted" });
});

module.exports = { listCategories, createCategory, updateCategory, deleteCategory };
