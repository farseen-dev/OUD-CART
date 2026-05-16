const Product = require("../models/Product");
const Review = require("../models/Review");
const { isDatabaseConnected } = require("../config/db");
const { makeId, productRecords, reviews } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");
const { serializeProduct } = require("../utils/productSerializer");
const { slugify } = require("../utils/slugify");

function generateSku(title, productType) {
  const prefix = productType === "inspired" ? "INS" : "ORG";
  const base = slugify(title).slice(0, 6).toUpperCase() || "PERFUM";
  return `${prefix}-${base}-${Date.now().toString().slice(-6)}`;
}

function normalizeSizeOptions(items = [], fallbackSize = "100ml", fallbackStock = 0, fallbackPrice = 0, fallbackDiscountPrice = 0) {
  const normalized = (items || [])
    .map((item) => ({
      label: item.label?.trim() || "",
      price: Number(item.price || 0),
      discountPrice: Number(item.discountPrice || 0),
      stock: Number(item.stock || 0),
    }))
    .filter((item) => item.label);

  return normalized.length
    ? normalized
    : [
        {
          label: fallbackSize,
          price: Number(fallbackPrice || 0),
          discountPrice: Number(fallbackDiscountPrice || 0),
          stock: Number(fallbackStock || 0),
        },
      ];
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
  if (isDatabaseConnected()) {
    const Order = require("../models/Order");
    const sales = await Order.aggregate([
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

  const { orders } = require("../data/memoryStore");
  const salesMap = new Map();

  orders.forEach((order) => {
    (order.items || []).forEach((item) => {
      const current = salesMap.get(item.product) || 0;
      salesMap.set(item.product, current + Number(item.quantity || 0));
    });
  });

  return [...salesMap.entries()]
    .map(([productId, unitsSold]) => ({ productId: String(productId), unitsSold }))
    .sort((a, b) => b.unitsSold - a.unitsSold);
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
  let items = [];
  const salesSummary = await getProductSalesSummary();
  const topSellingIds = new Set(salesSummary.slice(0, 4).filter((item) => item.unitsSold > 0).map((item) => item.productId));

  if (isDatabaseConnected()) {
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
  } else {
    items = productRecords.filter((item) => {
      if (featured === "true" && !item.featured) return false;
      if (newArrival === "true" && !item.newArrival) return false;
      if (category && item.category !== category) return false;
      if (productType === "original" && !(item.originalPerfume || item.productType === "original" || item.purchaseOptions?.some((option) => option.type === "original"))) return false;
      if (productType === "inspired" && !(item.inspiredPerfume || item.productType === "inspired" || item.purchaseOptions?.some((option) => option.type === "inspired"))) return false;
      if (brand && item.brand !== brand) return false;
      if (gender && item.gender !== gender) return false;
      if (search && !item.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }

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
  let product;
  let productReviews = [];

  if (isDatabaseConnected()) {
    product = await Product.findOne({ slug: req.params.slug });
    if (product) {
      productReviews = await Review.find({ product: product._id }).populate("user", "name");
    }
  } else {
    product = productRecords.find((item) => item.slug === req.params.slug);
    productReviews = reviews
      .filter((item) => item.product === product?._id)
      .map((review) => ({
        ...review,
        user: { _id: review.user, name: "Verified Client" },
      }));
  }

  if (!product) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  const salesSummary = await getProductSalesSummary();
  const topSellingIds = new Set(salesSummary.slice(0, 4).filter((item) => item.unitsSold > 0).map((item) => item.productId));

  const relatedProducts = (
    isDatabaseConnected()
      ? await Product.find({
          _id: { $ne: product._id },
          $or: [{ category: product.category }, { brand: product.brand }, { productType: product.productType }],
        }).limit(4)
      : productRecords
          .filter(
            (item) =>
              item.slug !== req.params.slug &&
              (item.category === product.category || item.brand === product.brand || item.productType === product.productType),
          )
          .slice(0, 4)
  ).map((item) => serializeProduct(item, { topSelling: topSellingIds.has(String(item._id)) }));

  return res.json({
    success: true,
    product: serializeProduct(product, { topSelling: topSellingIds.has(String(product._id)) }),
    reviews: productReviews,
    relatedProducts,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const normalizedPayload = buildProductPayload(req.body);

  if (isDatabaseConnected()) {
    const payload = {
      ...normalizedPayload,
      slug: await ensureUniqueSlug(Product, normalizedPayload.title || normalizedPayload.name),
      badge: req.body.badge || undefined,
    };
    delete payload.topSelling;
    const product = await Product.create(payload);
    return res.status(201).json({ success: true, product: serializeProduct(product) });
  }

  const product = {
    _id: makeId("product"),
    ...normalizedPayload,
    images: req.body.images?.length ? req.body.images : [req.body.image].filter(Boolean),
    slug: slugify(normalizedPayload.title || req.body.slug || ""),
    topSelling: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  productRecords.unshift(product);
  return res.status(201).json({ success: true, product: serializeProduct(product) });
});

const updateProduct = asyncHandler(async (req, res) => {
  const normalizedPayload = buildProductPayload(req.body);

  if (isDatabaseConnected()) {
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
  }

  const index = productRecords.findIndex((item) => item._id === req.params.id);
  const existing = productRecords[index];

  if (index === -1 || !existing) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  const updated = {
    ...existing,
    ...normalizedPayload,
    slug: req.body.title || req.body.name ? slugify(req.body.title || req.body.name) : existing.slug,
    images: req.body.images?.length ? req.body.images : existing.images,
    topSelling: existing.topSelling,
    updatedAt: new Date().toISOString(),
  };
  productRecords[index] = updated;
  res.json({ success: true, product: serializeProduct(updated) });
});

const deleteProduct = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }

    return res.json({ success: true, message: "Product deleted" });
  }

  const index = productRecords.findIndex((item) => item._id === req.params.id);
  if (index === -1) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  productRecords.splice(index, 1);
  res.json({ success: true, message: "Product deleted" });
});

module.exports = {
  listProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
