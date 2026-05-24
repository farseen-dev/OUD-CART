import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, extractErrorMessage } from "../services/api";
import { useAuth } from "./AuthContext";

const StoreContext = createContext(null);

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

function normalizeSizeOptions(items = [], fallbackSize = "", fallbackStock = 0, fallbackPrice = 0, fallbackDiscountPrice = 0) {
  if (items?.length) {
    const normalized = items
      .map((item) => ({
        label: item.label || "",
        stock: Number(item.stock ?? 0),
      }))
      .filter((item) => item.label);
    const baseLabel = normalized[0]?.label || fallbackSize;

    return normalized.map((item) => ({
      ...item,
      ...deriveSizePricing(item.label, baseLabel, fallbackPrice, fallbackDiscountPrice),
    }));
  }

  return fallbackSize
    ? [{ label: fallbackSize, stock: Number(fallbackStock ?? 0), ...deriveSizePricing(fallbackSize, fallbackSize, fallbackPrice, fallbackDiscountPrice) }]
    : [];
}

function normalizePurchaseOptions(product) {
  if (product.purchaseOptions?.length) {
    return product.purchaseOptions
      .map((option) => ({
        type: option.type === "inspired" ? "inspired" : "original",
        label: option.label || (option.type === "inspired" ? "Inspired" : "Original"),
        sku: option.sku || "",
        price: Number(option.price ?? 0),
        discountPrice: Number(option.discountPrice ?? 0),
        sizeOptions: normalizeSizeOptions(option.sizeOptions, "", 0, option.price ?? 0, option.discountPrice ?? 0),
      }))
      .filter((option) => option.price >= 0);
  }

  const fallbackType = product.productType === "inspired" ? "inspired" : "original";
  return [
    {
      type: fallbackType,
      label: fallbackType === "inspired" ? "Inspired" : "Original",
      sku: product.sku || "",
      price: Number(product.price ?? 0),
      discountPrice: Number(product.discountPrice ?? 0),
      sizeOptions: normalizeSizeOptions(product.sizeOptions, product.size, product.stock, product.price ?? 0, product.discountPrice ?? 0),
    },
  ];
}

function normalizeProduct(product) {
  const purchaseOptions = normalizePurchaseOptions(product);
  const defaultPurchaseOption =
    purchaseOptions.find((option) => option.type === "original") || purchaseOptions[0] || null;
  const sizeOptions = defaultPurchaseOption?.sizeOptions?.length
    ? defaultPurchaseOption.sizeOptions
    : normalizeSizeOptions(product.sizeOptions, product.size, product.stock, defaultPurchaseOption?.price ?? product.price ?? 0, defaultPurchaseOption?.discountPrice ?? product.discountPrice ?? 0);
  const originalPerfume = purchaseOptions.some((option) => option.type === "original") || Boolean(product.originalPerfume);
  const inspiredPerfume = purchaseOptions.some((option) => option.type === "inspired") || Boolean(product.inspiredPerfume);

  return {
    ...product,
    _id: product._id || product.id,
    title: product.title || product.name,
    name: product.title || product.name,
    image: product.image || product.images?.[0] || product.gallery?.[0] || "",
    gallery: product.gallery || product.images || [],
    images: product.images || product.gallery || [],
    notes: product.notes || product.fragranceNotes || [],
    fragranceNotes: product.fragranceNotes || product.notes || [],
    rating: product.rating || 0,
    reviewsCount: product.reviewsCount || 0,
    purchaseOptions,
    defaultPurchaseType: defaultPurchaseOption?.type || "original",
    price: Number(defaultPurchaseOption?.price ?? product.price ?? 0),
    discountPrice: Number(defaultPurchaseOption?.discountPrice ?? product.discountPrice ?? 0),
    sizeOptions,
    size: sizeOptions[0]?.label || product.size || "",
    stock: sizeOptions.reduce((sum, item) => sum + Number(item.stock || 0), 0) || Number(product.stock ?? 0),
    productType: defaultPurchaseOption?.type || product.productType || "original",
    originalPerfume,
    inspiredPerfume,
  };
}

export function StoreProvider({ children }) {
  const { user, setUser, isAuthenticated, isLoading } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [homeConfig, setHomeConfig] = useState({});
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminReviews, setAdminReviews] = useState([]);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!isAuthenticated) {
      setCart([]);
      setWishlist([]);
      localStorage.removeItem("noir-oudh-cart");
      localStorage.removeItem("noir-oudh-wishlist");
      return;
    }

    const storedCart = localStorage.getItem("noir-oudh-cart");
    setCart(storedCart ? JSON.parse(storedCart) : []);
    setWishlist(user?.wishlist || []);
  }, [isAuthenticated, isLoading, user]);

  useEffect(() => {
    if (!isAuthenticated || isLoading) {
      return;
    }

    localStorage.setItem("noir-oudh-cart", JSON.stringify(cart));
  }, [cart, isAuthenticated, isLoading]);

  useEffect(() => {
    if (!isAuthenticated || isLoading) {
      return;
    }

    localStorage.setItem("noir-oudh-wishlist", JSON.stringify(wishlist));
  }, [wishlist, isAuthenticated, isLoading]);

  useEffect(() => {
    async function bootstrapStore() {
      try {
        const [{ data: productsData }, { data: categoriesData }, { data: homeData }] = await Promise.all([
          api.get("/products"),
          api.get("/categories"),
          api.get("/storefront/home"),
        ]);
        setProducts((productsData.products || []).map(normalizeProduct));
        setCategories(categoriesData.categories || []);
        if (homeData.config) {
          setHomeConfig((current) => ({
            ...current,
            legacySectionImage: homeData.config.legacySectionImage || current.legacySectionImage,
            originalCollectionImage: homeData.config.originalCollectionImage || current.originalCollectionImage,
            inspiredCollectionImage: homeData.config.inspiredCollectionImage || current.inspiredCollectionImage,
            heroSlides: homeData.config.heroSlides || current.heroSlides,
            heroVideo: homeData.config.heroVideoUrl || current.heroVideo,
            heroPoster: homeData.config.heroPosterUrl || current.heroPoster,
            headline: homeData.config.heroTitle || current.headline,
            subheading: homeData.config.heroSubtitle || current.subheading,
            featuredSlugs: homeData.config.featuredSlugs || current.featuredSlugs,
          }));
        }
      } catch (_error) {
        setProducts([]);
        setCategories([]);
        setHomeConfig({});
      } finally {
        setIsBootstrapping(false);
      }
    }

    bootstrapStore();
  }, []);

  useEffect(() => {
    async function loadOrders() {
      if (!isAuthenticated) {
        setOrders([]);
        setAnalytics(null);
        setAdminOrders([]);
        setAdminUsers([]);
        setAdminReviews([]);
        return;
      }

      try {
        const { data } = await api.get("/orders/mine");
        setOrders(data.orders || []);
      } catch (_error) {
        setOrders([]);
      }
    }

    loadOrders();
  }, [isAuthenticated]);

  const featuredProducts = useMemo(() => {
    const featuredSlugs = new Set(homeConfig.featuredSlugs || []);
    const featured = products.filter((item) => featuredSlugs.has(item.slug));
    return featured.length ? featured : products.filter((item) => item.featured).slice(0, 4);
  }, [products, homeConfig]);

  const bestSellers = useMemo(
    () => products.filter((item) => item.topSelling).slice(0, 4),
    [products],
  );

  const addToCart = useCallback((product, quantity = 1, selectedSize = "", selectedPurchaseType = "") => {
    setCart((current) => {
      const purchaseOption =
        product.purchaseOptions?.find((item) => item.type === selectedPurchaseType) ||
        product.purchaseOptions?.find((item) => item.type === product.defaultPurchaseType) ||
        product.purchaseOptions?.[0] ||
        null;
      const sizeOptions = purchaseOption?.sizeOptions?.length ? purchaseOption.sizeOptions : product.sizeOptions || [];
      const sizeLabel = selectedSize || sizeOptions[0]?.label || product.size || "";
      const selectedSizeOption =
        sizeOptions.find((item) => item.label === sizeLabel) ||
        sizeOptions[0] ||
        null;
      const purchaseType = purchaseOption?.type || product.defaultPurchaseType || product.productType || "original";
      const purchaseLabel = purchaseOption?.label || (purchaseType === "inspired" ? "Inspired" : "Original");
      const price = Number(
        selectedSizeOption?.discountPrice > 0
          ? selectedSizeOption.discountPrice
          : selectedSizeOption?.price > 0
            ? selectedSizeOption.price
            : purchaseOption?.discountPrice > 0
              ? purchaseOption.discountPrice
              : purchaseOption?.price ?? product.price ?? 0,
      );
      const existing = current.find(
        (item) => item.productId === product._id && item.sizeLabel === sizeLabel && item.purchaseType === purchaseType,
      );
      if (existing) {
        return current.map((item) =>
          item.productId === product._id && item.sizeLabel === sizeLabel && item.purchaseType === purchaseType
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }

      return [
        ...current,
        {
          productId: product._id,
          slug: product.slug,
          name: product.name,
          image: product.image,
          price,
          quantity,
          purchaseType,
          purchaseLabel,
          sizeLabel,
        },
      ];
    });
  }, []);

  const updateCartQuantity = useCallback((productId, quantity, sizeLabel = "", purchaseType = "") => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((item) => !(item.productId === productId && item.sizeLabel === sizeLabel && item.purchaseType === purchaseType))
        : current.map((item) =>
            item.productId === productId && item.sizeLabel === sizeLabel && item.purchaseType === purchaseType
              ? { ...item, quantity }
              : item,
          ),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(async (productId) => {
    if (isAuthenticated) {
      const { data } = await api.patch(`/users/wishlist/${productId}`);
      setWishlist(data.wishlist || []);
      setUser((current) => (current ? { ...current, wishlist: data.wishlist || [] } : current));
      return data.wishlist || [];
    }

    setWishlist((current) =>
      current.includes(productId) ? current.filter((item) => item !== productId) : [...current, productId],
    );
    return null;
  }, [isAuthenticated, setUser]);

  const submitContact = useCallback(async (payload) => {
    const { data } = await api.post("/storefront/contact", payload);
    return data;
  }, []);

  const subscribeNewsletter = useCallback(async (email) => {
    const { data } = await api.post("/storefront/newsletter", { email });
    return data;
  }, []);

  const placeOrder = useCallback(async (payload) => {
    const { data } = await api.post("/orders", payload);
    setOrders((current) => [data.order, ...current]);
    clearCart();
    return data.order;
  }, [clearCart]);

  const cancelMyOrder = useCallback(async (orderId) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/cancel`);
      setOrders((current) => current.map((order) => (order._id === orderId ? data.order : order)));
      return data.order;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Unable to cancel order"));
    }
  }, []);

  const returnMyOrder = useCallback(async (orderId) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/return`);
      setOrders((current) => current.map((order) => (order._id === orderId ? data.order : order)));
      return data.order;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Unable to request return"));
    }
  }, []);

  const refreshAdmin = useCallback(async () => {
    const [{ data: analyticsData }, { data: ordersData }, { data: productsData }, { data: usersData }, { data: categoriesData }, { data: reviewsData }] = await Promise.all([
      api.get("/admin/analytics"),
      api.get("/admin/orders"),
      api.get("/products"),
      api.get("/admin/users"),
      api.get("/categories"),
      api.get("/admin/reviews"),
    ]);

    setAnalytics(analyticsData.analytics);
    setAdminOrders(ordersData.orders || []);
    setProducts((productsData.products || []).map(normalizeProduct));
    setAdminUsers((usersData.users || []).filter((user) => user.role !== "admin"));
    setCategories(categoriesData.categories || []);
    setAdminReviews(reviewsData.reviews || []);
  }, []);

  const updateAdminOrderStatus = useCallback(async (id, payload) => {
    const { data } = await api.patch(`/admin/orders/${id}/status`, payload);
    setAdminOrders((current) =>
      current.map((order) => (order._id === id ? data.order : order)),
    );
    return data.order;
  }, []);

  const deleteAdminUser = useCallback(async (id) => {
    await api.delete(`/admin/users/${id}`);
    setAdminUsers((current) => current.filter((user) => user._id !== id));
    setAdminOrders((current) => current.filter((order) => order.user?._id !== id && order.user !== id));
  }, []);

  const updateAdminUserBlockStatus = useCallback(async (id, isBlocked) => {
    const { data } = await api.patch(`/admin/users/${id}/block`, { isBlocked });
    setAdminUsers((current) => current.map((user) => (user._id === id ? data.user : user)));
    return data.user;
  }, []);

  const getAdminUserSummary = useCallback(async (id) => {
    const { data } = await api.get(`/admin/users/${id}/orders`);
    return data.summary;
  }, []);

  const updateAdminReviewStatus = useCallback(async (id, approvalStatus) => {
    const { data } = await api.patch(`/admin/reviews/${id}`, { approvalStatus });
    setAdminReviews((current) => current.map((review) => (review._id === id ? data.review : review)));
    return data.review;
  }, []);

  const deleteAdminReview = useCallback(async (id) => {
    await api.delete(`/admin/reviews/${id}`);
    setAdminReviews((current) => current.filter((review) => review._id !== id));
  }, []);

  const saveHomeConfig = useCallback(async (payload) => {
    const { data } = await api.put("/admin/home-config", payload);
    setHomeConfig((current) => ({
      ...current,
      legacySectionImage: data.config.legacySectionImage || current.legacySectionImage,
      originalCollectionImage: data.config.originalCollectionImage || current.originalCollectionImage,
      inspiredCollectionImage: data.config.inspiredCollectionImage || current.inspiredCollectionImage,
      heroSlides: data.config.heroSlides || current.heroSlides,
      headline: data.config.heroTitle || current.headline,
      subheading: data.config.heroSubtitle || current.subheading,
      heroVideo: data.config.heroVideoUrl || current.heroVideo,
      heroPoster: data.config.heroPosterUrl || current.heroPoster,
      featuredSlugs: data.config.featuredSlugs || current.featuredSlugs,
    }));
    return data.config;
  }, []);

  const createProduct = useCallback(async (payload) => {
    const { data } = await api.post("/products", payload);
    setProducts((current) => [normalizeProduct(data.product), ...current]);
    return data.product;
  }, []);

  const updateProduct = useCallback(async (id, payload) => {
    const { data } = await api.put(`/products/${id}`, payload);
    setProducts((current) =>
      current.map((item) => (item._id === id ? normalizeProduct(data.product) : item)),
    );
    return data.product;
  }, []);

  const deleteProduct = useCallback(async (id) => {
    await api.delete(`/products/${id}`);
    setProducts((current) => current.filter((item) => item._id !== id));
  }, []);

  const reloadProducts = useCallback(async () => {
    try {
      const { data } = await api.get("/products");
      setProducts((data.products || []).map(normalizeProduct));
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Unable to reload products"));
    }
  }, []);

  const uploadAdminImage = useCallback(async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    const { data } = await api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.file;
  }, []);

  const getProductBySlug = useCallback((slug) => products.find((item) => item.slug === slug), [products]);

  const createCategory = useCallback(async (payload) => {
    const { data } = await api.post("/categories", payload);
    setCategories((current) =>
      [...current, data.category].sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)),
    );
    return data.category;
  }, []);

  const updateCategory = useCallback(async (id, payload) => {
    const { data } = await api.put(`/categories/${id}`, payload);
    setCategories((current) =>
      current
        .map((item) => (item._id === id ? data.category : item))
        .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)),
    );
    return data.category;
  }, []);

  const deleteCategory = useCallback(async (id) => {
    await api.delete(`/categories/${id}`);
    setCategories((current) => current.filter((item) => item._id !== id));
  }, []);

  const value = useMemo(
    () => ({
      products,
      categories,
      featuredProducts,
      bestSellers,
      homeConfig,
      cart,
      wishlist,
      orders,
      analytics,
      adminOrders,
      adminUsers,
      adminReviews,
      isBootstrapping,
      addToCart,
      updateCartQuantity,
      clearCart,
      toggleWishlist,
      submitContact,
      subscribeNewsletter,
      placeOrder,
      cancelMyOrder,
      returnMyOrder,
      refreshAdmin,
      updateAdminOrderStatus,
      deleteAdminUser,
      updateAdminUserBlockStatus,
      getAdminUserSummary,
      updateAdminReviewStatus,
      deleteAdminReview,
      saveHomeConfig,
      createProduct,
      updateProduct,
      deleteProduct,
      createCategory,
      updateCategory,
      deleteCategory,
      uploadAdminImage,
      normalizeProduct,
      getProductBySlug,
      reloadProducts,
    }),
    [products, categories, featuredProducts, bestSellers, homeConfig, cart, wishlist, orders, analytics, adminOrders, adminUsers, adminReviews, isBootstrapping, addToCart, updateCartQuantity, clearCart, toggleWishlist, submitContact, subscribeNewsletter, placeOrder, cancelMyOrder, returnMyOrder, refreshAdmin, updateAdminOrderStatus, deleteAdminUser, updateAdminUserBlockStatus, getAdminUserSummary, updateAdminReviewStatus, deleteAdminReview, saveHomeConfig, createProduct, updateProduct, deleteProduct, createCategory, updateCategory, deleteCategory, uploadAdminImage, getProductBySlug, reloadProducts],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return context;
}
