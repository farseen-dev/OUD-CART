const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: "" },
    comment: { type: String, required: true },
    verifiedPurchase: { type: Boolean, default: false },
    approvalStatus: { type: String, enum: ["pending", "approved"], default: "pending" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Review", reviewSchema);
