const Product = require("../models/Product");
const Review = require("../models/Review");
const { isDatabaseConnected } = require("../config/db");
const { asyncHandler } = require("../utils/asyncHandler");
const { serializeProduct } = require("../utils/productSerializer");
const { slugify } = require("../utils/slugify");

function generateSku(title, productType) {
  const prefix = productType === "inspired" ? "INS" : "ORG";
  const base = slugify(title).slice(0, 6).toUpperCase() || "PERFUM";
  return `${prefix}-${base}-${Date.now().toString().slice(-6)}`;
}

function parseSizeVolume(label = "") {
  const match = String(label).trim().match(/(\d+(?:\.\d+)?)\s*ml/i);
  return match ? Number(match[1]) : null;
}

function roundCurrency(value) {
  return Math.max(0, Math.round(Number(value) || 0));
}

function deriveSizePricing(label, baseLabel, basePrice = 0, baseDiscountPrice = 0) {
  const volume = parseSizeVolume(label);
  const baseVolume = parseSizeVolume(baseLabel);
  if (!volume || !baseVolume) {
    return {
      price: roundCurrency(basePrice),
      discountPrice: roundCurrency(baseDiscountPrice),
    };
  }

  const ratio = volume / baseVolume;
  return {
    price: roundCurrency(Number(basePrice || 0) * ratio),
    discountPrice: baseDiscountPrice > 0 ? roundCurrency(Number(baseDiscountPrice || 0) * ratio) : 0,
  };
}

function normalizeSizeOptions(items = [], fallbackSize = "100ml", fallbackStock = 0, fallbackPrice = 0, fallbackDiscountPrice = 0) {
  const normalized = (items || [])
    .map((item) => ({
      label: item.label?.trim() || "",
      stock: Number(item.stock || 0),
    }))
    .filter((item) => item.label);

  const sizeOptions = normalized.length
    ? normalized
    : [
        {
          label: fallbackSize,
          stock: Number(fallbackStock || 0),
        },
      ];

  const baseLabel = sizeOptions[0]?.label || fallbackSize;

  return sizeOptions.map((item) => ({
    ...item,
    ...deriveSizePricing(item.label, baseLabel, fallbackPrice, fallbackDiscountPrice),
  }));
}

function normalizePurchaseOptions(body = {}, title = "") {
  const sourceOptions = Array.isArray(body.purchaseOptions) ? body.purchaseOptions : [];
  const normalized = sourceOptions
    .filter((option) => option?.enabled !== false)
    .map((option) => {
      const type = option.type === "inspired" ? "inspired" : "original";
      const sizeOptions = normalizeSizeOptions(
        option.sizeOptions,
        body.size || "100ml",
        body.stock || 0,
        option.price || 0,
        option.discountPrice || 0,
      );

      return {
        type,
        label: option.label?.trim() || (type === "inspired" ? "Inspired" : "Original"),
        sku: option.sku?.trim() || "",
        price: Number(option.price || 0),
        discountPrice: Number(option.discountPrice || 0),
        sizeOptions,
      };
    })
    .filter((option) => Number.isFinite(option.price) && option.price >= 0);

  if (normalized.length) {
    return normalized;
  }

  return [
    {
      type: body.productType === "inspired" ? "inspired" : "original",
      label: body.productType === "inspired" ? "Inspired" : "Original",
      sku: body.sku?.trim() || generateSku(title, body.productType),
      price: Number(body.price || 0),
      discountPrice: Number(body.discountPrice || 0),
      sizeOptions: normalizeSizeOptions(
        body.sizeOptions,
        body.size || "100ml",
        body.stock || 0,
        body.price || 0,
        body.discountPrice || 0,
      ),
    },
  ];
}

function buildProductPayload(body = {}) {
  const title = body.title || body.name || "";
  const purchaseOptions = normalizePurchaseOptions(body, title);
  const defaultPurchaseOption =
    purchaseOptions.find((option) => option.type === "original") || purchaseOptions[0];
  const sizeOptions = defaultPurchaseOption?.sizeOptions || [];

  return {
    ...body,
    title,
    sku: body.sku?.trim() || defaultPurchaseOption?.sku || generateSku(title, defaultPurchaseOption?.type),
    productType: defaultPurchaseOption?.type || "original",
    purchaseOptions,
    price: Number(defaultPurchaseOption?.price || 0),
    discountPrice: Number(defaultPurchaseOption?.discountPrice || 0),
    sizeOptions,
    size: sizeOptions[0]?.label || body.size || "",
    stock: sizeOptions.reduce((sum, item) => sum + Number(item.stock || 0), 0),
    originalPerfume: purchaseOptions.some((option) => option.type === "original"),
    inspiredPerfume: purchaseOptions.some((option) => option.type === "inspired"),
    linkedProduct: body.linkedProduct || null,
  };
}

async function ensureUniqueSlug(Model, title, excludeId) {
  const baseSlug = slugify(title) || `perfume-${Date.now()}`;
  let candidate = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await Model.findOne(excludeId ? { slug: candidate, _id: { $ne: excludeId } } : { slug: candidate }).lean();
    if (!existing) {
      return candidate;
    }
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }
}

async function getProductSalesSummary() {
  if (!isDatabaseConnected()) {
    return [];
  }

  const Order = require("../models/Order");
  const sales = await Order.aggregate([
    {
      $match: {
        orderStatus: { $nin: ["cancelled", "returned"] },
        refundStatus: { $nin: ["requested", "approved", "refunded"] },
      },
    },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        unitsSold: { $sum: "$items.quantity" },
      },
    },
    { $sort: { unitsSold: -1 } },
  ]);

  return sales.map((item) => ({
    productId: String(item._id),
    unitsSold: Number(item.unitsSold || 0),
  }));
}

const listProducts = asyncHandler(async (req, res) => {
  const {
    featured,
    topSelling,
    newArrival,
    category,
    search,
    productType,
    brand,
    gender,
    limit,
    sort = "latest",
  } = req.query;
  if (!isDatabaseConnected()) {
    return res.json({ success: true, count: 0, products: [] });
  }

  let items = [];
  const salesSummary = await getProductSalesSummary();
  const topSellingIds = new Set(salesSummary.slice(0, 4).filter((item) => item.unitsSold > 0).map((item) => item.productId));

  const query = {};
  if (featured === "true") query.featured = true;
  if (newArrival === "true") query.newArrival = true;
  if (category) query.category = category;
  if (productType === "original") {
    query.$or = [{ productType: "original" }, { originalPerfume: true }, { "purchaseOptions.type": "original" }];
  }
  if (productType === "inspired") {
    query.$or = [{ productType: "inspired" }, { inspiredPerfume: true }, { "purchaseOptions.type": "inspired" }];
  }
  if (brand) query.brand = brand;
  if (gender) query.gender = gender;
  if (search) query.title = { $regex: search, $options: "i" };

  const sortMap = {
    latest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
  };

  items = await Product.find(query)
    .sort(sortMap[sort] || sortMap.latest);

  if (topSelling === "true") {
    items = items.filter((item) => topSellingIds.has(String(item._id)));
    items.sort((a, b) => {
      const aUnits = salesSummary.find((item) => item.productId === String(a._id))?.unitsSold || 0;
      const bUnits = salesSummary.find((item) => item.productId === String(b._id))?.unitsSold || 0;
      return bUnits - aUnits;
    });
  }

  if (limit) {
    items = items.slice(0, Number(limit));
  }

  const serialized = items.map((item) => serializeProduct(item, { topSelling: topSellingIds.has(String(item._id)) }));
  res.json({ success: true, count: serialized.length, products: serialized });
});

const getProductBySlug = asyncHandler(async (req, res) => {
  if (!isDatabaseConnected()) {
    const error = new Error("Database is not connected");
    error.statusCode = 503;
    throw error;
  }

  let product = await Product.findOne({ slug: req.params.slug });
  let productReviews = [];

  if (product) {
    productReviews = await Review.find({ product: product._id }).populate("user", "name");
  }

  if (!product) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  const salesSummary = await getProductSalesSummary();
  const topSellingIds = new Set(salesSummary.slice(0, 4).filter((item) => item.unitsSold > 0).map((item) => item.productId));

  const relatedProducts = (
    await Product.find({
      _id: { $ne: product._id },
      $or: [{ category: product.category }, { brand: product.brand }, { productType: product.productType }],
    }).limit(4)
  ).map((item) => serializeProduct(item, { topSelling: topSellingIds.has(String(item._id)) }));

  return res.json({
    success: true,
    product: serializeProduct(product, { topSelling: topSellingIds.has(String(product._id)) }),
    reviews: productReviews,
    relatedProducts,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  if (!isDatabaseConnected()) {
    const error = new Error("Database is not connected");
    error.statusCode = 503;
    throw error;
  }

  const normalizedPayload = buildProductPayload(req.body);
  const payload = {
    ...normalizedPayload,
    slug: await ensureUniqueSlug(Product, normalizedPayload.title || normalizedPayload.name),
    badge: req.body.badge || undefined,
  };
  delete payload.topSelling;
  const product = await Product.create(payload);
  return res.status(201).json({ success: true, product: serializeProduct(product) });
});

const updateProduct = asyncHandler(async (req, res) => {
  if (!isDatabaseConnected()) {
    const error = new Error("Database is not connected");
    error.statusCode = 503;
    throw error;
  }

  const normalizedPayload = buildProductPayload(req.body);
  const payload = {
    ...normalizedPayload,
  };
  delete payload.topSelling;
  if (req.body.title || req.body.name) {
    payload.slug = await ensureUniqueSlug(Product, req.body.title || req.body.name, req.params.id);
  }
  const product = await Product.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  return res.json({ success: true, product: serializeProduct(product) });
});

const deleteProduct = asyncHandler(async (req, res) => {
  if (!isDatabaseConnected()) {
    const error = new Error("Database is not connected");
    error.statusCode = 503;
    throw error;
  }

  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  return res.json({ success: true, message: "Product deleted" });
});

module.exports = {
  listProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
