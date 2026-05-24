const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    stage: { type: String, enum: ["top", "middle", "base"], default: "top" },
    strength: { type: Number, min: 0, max: 100, default: 50 },
  },
  { _id: false },
);

const sizeOptionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    price: { type: Number, min: 0, default: 0 },
    discountPrice: { type: Number, min: 0, default: 0 },
    stock: { type: Number, min: 0, default: 0 },
  },
  { _id: false },
);

const purchaseOptionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["original", "inspired"], required: true },
    label: { type: String, trim: true },
    sku: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: 0, min: 0 },
    sizeOptions: [sizeOptionSchema],
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    sku: { type: String, trim: true, unique: true, sparse: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    shortDescription: { type: String, default: "" },
    brand: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    gender: { type: String, enum: ["men", "women", "unisex"], default: "unisex" },
    productType: { type: String, enum: ["original", "inspired"], required: true },
    collectionName: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: 0, min: 0 },
    size: { type: String, default: "100ml" },
    sizeOptions: [sizeOptionSchema],
    purchaseOptions: [purchaseOptionSchema],
    linkedProduct: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
    images: [{ type: String, required: true }],
    fragranceNotes: [noteSchema],
    stock: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: "Review" }],
    reviewsCount: { type: Number, default: 0 },
    wishlistCount: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    topSelling: { type: Boolean, default: false },
    newArrival: { type: Boolean, default: false },
    originalPerfume: { type: Boolean, default: false },
    inspiredPerfume: { type: Boolean, default: false },
    seoTitle: String,
    seoDescription: String,
    badge: String,
    mood: { type: String, default: "Luxury composition" },
  },
  { timestamps: true },
);

productSchema.virtual("name").get(function getName() {
  return this.title;
});

module.exports = mongoose.model("Product", productSchema);
