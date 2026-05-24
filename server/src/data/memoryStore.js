const bcrypt = require("bcryptjs");
const { categories, products } = require("./sampleData");

function makeId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

const users = [
  {
    _id: "user_admin_demo",
    name: "Noir Oudh Admin",
    email: "admin@noiroudh.com",
    password: bcrypt.hashSync("Admin@123", 10),
    role: "admin",
    isBlocked: false,
    phone: "+971500000000",
    avatar: "",
    isEmailVerified: true,
    settings: { marketingEmails: true, orderUpdates: true, darkMode: true },
    wishlist: [],
    addresses: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "user_client_demo",
    name: "Aaliyah Rahman",
    email: "client@noiroudh.com",
    password: bcrypt.hashSync("Client@123", 10),
    role: "user",
    isBlocked: false,
    phone: "+971511112222",
    avatar: "",
    isEmailVerified: true,
    settings: { marketingEmails: true, orderUpdates: true, darkMode: true },
    wishlist: ["product_3"],
    addresses: [
      {
        _id: "address_demo_1",
        name: "Aaliyah Rahman",
        phone: "+971511112222",
        country: "UAE",
        state: "Dubai",
        city: "Dubai",
        zip: "00000",
        fullAddress: "Dubai Design District, Building 7, Floor 4, Studio 19",
        label: "Studio",
        isDefault: true,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const productRecords = products.map((product, index) => ({
  _id: product._id || `product_${index + 1}`,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...product,
}));

const categoryRecords = categories.map((category, index) => ({
  _id: category._id || `category_${index + 1}`,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...category,
}));

const orders = [
  {
    _id: "order_demo_1",
    user: "user_client_demo",
    items: [
      {
        product: productRecords[0]._id,
        name: productRecords[0].title,
        image: productRecords[0].images[0],
        quantity: 1,
        price: productRecords[0].price,
      },
    ],
    shippingAddress: {
      name: "Aaliyah Rahman",
      phone: "+971511112222",
      fullAddress: "Dubai Design District, Building 7, Floor 4, Studio 19",
      city: "Dubai",
      state: "Dubai",
      zip: "00000",
      country: "UAE",
    },
    paymentMethod: "Razorpay",
    paymentStatus: "paid",
    orderStatus: "confirmed",
    refundStatus: "none",
    subtotal: productRecords[0].price,
    taxAmount: 0,
    shippingAmount: 0,
    discountAmount: 0,
    totalAmount: productRecords[0].price,
    trackingNumber: "DXB-TRACK-001",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const reviews = productRecords.map((product) => ({
  _id: makeId("review"),
  user: "user_client_demo",
  product: product._id,
  rating: product.rating || 5,
  title: "A polished signature",
  comment: `The ${product.title} composition feels expensive, smooth, and long-lasting.`,
  verifiedPurchase: true,
  approvalStatus: "approved",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}));

const wishlists = [
  {
    _id: "wishlist_1",
    user: "user_client_demo",
    items: [{ product: "product_3", addedAt: new Date().toISOString() }],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const storefront = {
  homeConfig: {},
  contacts: [],
  subscribers: [],
};

module.exports = {
  makeId,
  users,
  productRecords,
  categoryRecords,
  orders,
  reviews,
  wishlists,
  storefront,
};
