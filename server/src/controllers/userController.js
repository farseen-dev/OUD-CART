const User = require("../models/User");
const { isDatabaseConnected } = require("../config/db");
const { productRecords, users } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");
const { serializeProduct } = require("../utils/productSerializer");

const getProfile = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const user = await User.findById(req.user._id).populate("wishlist");
    return res.json({
      success: true,
      user: {
        ...user.toObject(),
        wishlistProducts: (user.wishlist || []).map(serializeProduct),
      },
    });
  }

  const user = users.find((item) => item._id === req.user._id);
  const wishlistProducts = (user?.wishlist || [])
    .map((productId) => productRecords.find((item) => item._id === productId))
    .filter(Boolean)
    .map(serializeProduct);
  const { password, ...safeUser } = user;
  res.json({ success: true, user: { ...safeUser, wishlistProducts } });
});

const updateProfile = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const user = await User.findById(req.user._id);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    user.avatar = req.body.avatar || user.avatar;
    if (req.body.addresses) {
      user.addresses = req.body.addresses;
    }

    const updatedUser = await user.save();
    return res.json({ success: true, user: updatedUser });
  }

  const user = users.find((item) => item._id === req.user._id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  user.name = req.body.name || user.name;
  user.phone = req.body.phone || user.phone;
  user.avatar = req.body.avatar || user.avatar;
  user.addresses = req.body.addresses || user.addresses || [];
  user.updatedAt = new Date().toISOString();

  const { password, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
});

const toggleWishlist = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((item) => item.toString() === req.params.productId);

    user.wishlist = exists
      ? user.wishlist.filter((item) => item.toString() !== req.params.productId)
      : [...user.wishlist, req.params.productId];

    await user.save();
    return res.json({ success: true, wishlist: user.wishlist });
  }

  const user = users.find((item) => item._id === req.user._id);
  const productExists = productRecords.some((item) => item._id === req.params.productId);
  if (!user || !productExists) {
    const error = new Error("Unable to update wishlist");
    error.statusCode = 404;
    throw error;
  }

  const exists = user.wishlist.includes(req.params.productId);
  user.wishlist = exists
    ? user.wishlist.filter((item) => item !== req.params.productId)
    : [...user.wishlist, req.params.productId];
  user.updatedAt = new Date().toISOString();

  res.json({ success: true, wishlist: user.wishlist });
});

module.exports = { getProfile, updateProfile, toggleWishlist };
