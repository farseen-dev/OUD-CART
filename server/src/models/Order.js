const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: String,
    image: String,
    purchaseType: { type: String, enum: ["original", "inspired"] },
    purchaseLabel: String,
    sizeLabel: String,
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [orderItemSchema],
    shippingAddress: {
      name: String,
      phone: String,
      fullAddress: String,
      city: String,
      state: String,
      zip: String,
      country: String,
    },
    paymentMethod: { type: String, default: "Razorpay" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    orderStatus: {
      type: String,
      enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"],
      default: "pending",
    },
    refundStatus: {
      type: String,
      enum: ["none", "requested", "approved", "refunded", "rejected"],
      default: "none",
    },
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, default: 0 },
    shippingAmount: { type: Number, default: 0 },
    couponCode: String,
    discountAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    trackingNumber: String,
    razorpayOrderId: String,
    razorpayPaymentId: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
