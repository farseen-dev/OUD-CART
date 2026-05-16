const Address = require("../models/Address");
const User = require("../models/User");
const { isDatabaseConnected } = require("../config/db");
const { makeId, users } = require("../data/memoryStore");
const { asyncHandler } = require("../utils/asyncHandler");

const listAddresses = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const items = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
    return res.json({ success: true, addresses: items });
  }

  const user = users.find((item) => item._id === req.user._id);
  res.json({ success: true, addresses: user?.addresses || [] });
});

const createAddress = asyncHandler(async (req, res) => {
  const payload = { ...req.body, user: req.user._id };

  if (isDatabaseConnected()) {
    if (payload.isDefault) {
      await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
      await User.updateOne({ _id: req.user._id }, { $set: { "addresses.$[].isDefault": false } });
    }
    const address = await Address.create(payload);
    return res.status(201).json({ success: true, address });
  }

  const user = users.find((item) => item._id === req.user._id);
  const address = {
    _id: makeId("address"),
    ...req.body,
    isDefault: Boolean(req.body.isDefault),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  if (address.isDefault) {
    user.addresses = (user.addresses || []).map((item) => ({ ...item, isDefault: false }));
  }
  user.addresses = [address, ...(user.addresses || [])];
  res.status(201).json({ success: true, address });
});

const updateAddress = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    if (req.body.isDefault) {
      await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
    }
    const address = await Address.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true },
    );
    if (!address) {
      const error = new Error("Address not found");
      error.statusCode = 404;
      throw error;
    }
    return res.json({ success: true, address });
  }

  const user = users.find((item) => item._id === req.user._id);
  const index = user?.addresses?.findIndex((item) => item._id === req.params.id) ?? -1;
  if (index === -1) {
    const error = new Error("Address not found");
    error.statusCode = 404;
    throw error;
  }
  if (req.body.isDefault) {
    user.addresses = user.addresses.map((item) => ({ ...item, isDefault: false }));
  }
  user.addresses[index] = { ...user.addresses[index], ...req.body, updatedAt: new Date().toISOString() };
  res.json({ success: true, address: user.addresses[index] });
});

const deleteAddress = asyncHandler(async (req, res) => {
  if (isDatabaseConnected()) {
    const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!address) {
      const error = new Error("Address not found");
      error.statusCode = 404;
      throw error;
    }
    return res.json({ success: true, message: "Address deleted" });
  }

  const user = users.find((item) => item._id === req.user._id);
  const next = (user?.addresses || []).filter((item) => item._id !== req.params.id);
  if (next.length === user.addresses.length) {
    const error = new Error("Address not found");
    error.statusCode = 404;
    throw error;
  }
  user.addresses = next;
  res.json({ success: true, message: "Address deleted" });
});

module.exports = { listAddresses, createAddress, updateAddress, deleteAddress };
