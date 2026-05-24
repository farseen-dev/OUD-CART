const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, default: "" },
    image: { type: String, default: "" },
    purchaseType: { type: String, enum: ["original", "inspired"], default: "original" },
    purchaseLabel: { type: String, default: "" },
    sizeLabel: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    price: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false },
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: [cartItemSchema],
    couponCode: { type: String, default: "" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Cart", cartSchema);
