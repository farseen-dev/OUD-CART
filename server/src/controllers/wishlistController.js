const User = require("../models/User");
const Wishlist = require("../models/Wishlist");
const { isDatabaseConnected } = require("../config/db");
const { productRecords, users, wishlists } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");
const { serializeProduct } = require("../utils/productSerializer");

const getWishlist = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate("items.product");
    const items = (wishlist?.items || []).map((item) => serializeProduct(item.product));
    return res.json({ success: true, wishlist: items });
  }

  const wishlist = wishlists.find((item) => item.user === req.user._id);
  const items = (wishlist?.items || [])
    .map((item) => productRecords.find((product) => product._id === item.product))
    .filter(Boolean)
    .map(serializeProduct);
  res.json({ success: true, wishlist: items });
});

const toggleWishlistItem = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const user = await User.findById(req.user._id);
    const wishlist =
      (await Wishlist.findOne({ user: req.user._id })) ||
      (await Wishlist.create({ user: req.user._id, items: [] }));
    const exists = wishlist.items.some((item) => item.product.toString() === req.params.productId);
    wishlist.items = exists
      ? wishlist.items.filter((item) => item.product.toString() !== req.params.productId)
      : [...wishlist.items, { product: req.params.productId }];
    user.wishlist = exists
      ? user.wishlist.filter((item) => item.toString() !== req.params.productId)
      : [...user.wishlist, req.params.productId];
    await Promise.all([wishlist.save(), user.save()]);
    return res.json({ success: true, wishlist: user.wishlist });
  }

  const user = users.find((item) => item._id === req.user._id);
  const wishlist = wishlists.find((item) => item.user === req.user._id);
  const exists = user.wishlist.includes(req.params.productId);
  user.wishlist = exists
    ? user.wishlist.filter((item) => item !== req.params.productId)
    : [...user.wishlist, req.params.productId];
  wishlist.items = exists
    ? wishlist.items.filter((item) => item.product !== req.params.productId)
    : [...wishlist.items, { product: req.params.productId, addedAt: new Date().toISOString() }];
  res.json({ success: true, wishlist: user.wishlist });
});

module.exports = { getWishlist, toggleWishlistItem };
