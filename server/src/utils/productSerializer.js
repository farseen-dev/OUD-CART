function serializeProduct(product, options = {}) {
  const plain = typeof product.toObject === "function" ? product.toObject() : product;
  const gallery = plain.gallery?.length ? plain.gallery : plain.images || [];
  const notes = plain.fragranceNotes?.length ? plain.fragranceNotes : plain.notes || [];
  const parseSizeVolume = (label = "") => {
    const match = String(label).trim().match(/(\d+(?:\.\d+)?)\s*ml/i);
    return match ? Number(match[1]) : null;
  };
  const roundCurrency = (value) => Math.max(0, Math.round(Number(value) || 0));
  const deriveSizePricing = (label, baseLabel, basePrice = 0, baseDiscountPrice = 0) => {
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
  };
  const normalizeSizeOptions = (items = [], fallbackSize = "", fallbackStock = 0, fallbackPrice = 0, fallbackDiscountPrice = 0) => {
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

    if (!fallbackSize) {
      return [];
    }

    return [
      {
        label: fallbackSize,
        stock: Number(fallbackStock ?? 0),
        ...deriveSizePricing(fallbackSize, fallbackSize, fallbackPrice, fallbackDiscountPrice),
      },
    ];
  };

  const fallbackType = plain.productType === "inspired" ? "inspired" : "original";
  const purchaseOptions = plain.purchaseOptions?.length
    ? plain.purchaseOptions
        .map((option) => ({
          type: option.type === "inspired" ? "inspired" : "original",
          label:
            option.label ||
            (option.type === "inspired" ? "Inspired" : "Original"),
          sku: option.sku || "",
          price: Number(option.price ?? 0),
          discountPrice: Number(option.discountPrice ?? 0),
          sizeOptions: normalizeSizeOptions(option.sizeOptions, "", 0, option.price ?? 0, option.discountPrice ?? 0),
        }))
        .filter((option) => option.price >= 0)
    : [
        {
          type: fallbackType,
          label: fallbackType === "inspired" ? "Inspired" : "Original",
          sku: plain.sku || "",
          price: Number(plain.price ?? 0),
          discountPrice: Number(plain.discountPrice ?? plain.compareAtPrice ?? 0),
          sizeOptions: normalizeSizeOptions(plain.sizeOptions, plain.size, plain.stock, plain.price ?? 0, plain.discountPrice ?? plain.compareAtPrice ?? 0),
        },
      ];
  const defaultPurchaseOption =
    purchaseOptions.find((option) => option.type === "original") || purchaseOptions[0] || null;
  const sizeOptions = defaultPurchaseOption?.sizeOptions?.length
    ? defaultPurchaseOption.sizeOptions
    : normalizeSizeOptions(plain.sizeOptions, plain.size, plain.stock, defaultPurchaseOption?.price ?? plain.price ?? 0, defaultPurchaseOption?.discountPrice ?? plain.discountPrice ?? plain.compareAtPrice ?? 0);
  const createdAt = plain.createdAt ? new Date(plain.createdAt) : null;
  const isNewArrival = createdAt ? Date.now() - createdAt.getTime() <= 7 * 24 * 60 * 60 * 1000 : false;
  const computedTopSelling = typeof options.topSelling === "boolean" ? options.topSelling : undefined;
  const hasOriginal = purchaseOptions.some((option) => option.type === "original");
  const hasInspired = purchaseOptions.some((option) => option.type === "inspired");

  return {
    ...plain,
    title: plain.title || plain.name,
    name: plain.title || plain.name,
    image: plain.image || gallery[0] || "",
    gallery,
    images: gallery,
    linkedProductId:
      typeof plain.linkedProduct === "object" && plain.linkedProduct !== null
        ? String(plain.linkedProduct._id || "")
        : plain.linkedProduct
          ? String(plain.linkedProduct)
          : "",
    fragranceNotes: notes,
    notes,
    purchaseOptions,
    defaultPurchaseType: defaultPurchaseOption?.type || fallbackType,
    sizeOptions,
    size: sizeOptions[0]?.label || plain.size || "",
    stock: sizeOptions.reduce((sum, item) => sum + Number(item.stock || 0), 0) || Number(plain.stock || 0),
    price: Number(defaultPurchaseOption?.price ?? plain.price ?? 0),
    discountPrice: Number(defaultPurchaseOption?.discountPrice ?? plain.discountPrice ?? plain.compareAtPrice ?? 0),
    topSelling: typeof computedTopSelling === "boolean" ? computedTopSelling : Boolean(plain.topSelling || plain.bestSeller),
    newArrival: isNewArrival,
    badge: isNewArrival ? "New Arrival" : plain.badge || "",
    productType: defaultPurchaseOption?.type || fallbackType,
    originalPerfume: hasOriginal || Boolean(plain.originalPerfume || plain.productType === "original"),
    inspiredPerfume: hasInspired || Boolean(plain.inspiredPerfume || plain.productType === "inspired"),
    mood: plain.mood || "Luxury composition",
  };
}

module.exports = { serializeProduct };
