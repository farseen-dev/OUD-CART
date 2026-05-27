import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiImage, FiPlus, FiTrash2 } from "react-icons/fi";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { RouteGuard } from "../../components/common/RouteGuard";
import { useStore } from "../../contexts/StoreContext";

const noteStages = ["top", "middle", "base"];
const defaultCategoryOptions = [
  { label: "Men's Fragrance", value: "Men's Fragrance" },
  { label: "Women's Fragrance", value: "Women's Fragrance" },
  { label: "Unisex", value: "Unisex" },
];
const genderOptions = [
  { label: "Men", value: "men" },
  { label: "Women", value: "women" },
  { label: "Unisex", value: "unisex" },
];

const perfumeTypeModes = [
  { value: "original", label: "Original", copy: "Retail product with its own pricing, SKU, and stock." },
  { value: "inspired", label: "Inspired", copy: "Alternative version linked back to an original reference." },
];

const createPurchaseOption = (type = "original", enabled = false) => ({
  type,
  enabled,
  label: type === "inspired" ? "Inspired" : "Original",
  sku: "",
  price: 0,
  discountPercent: 0,
  discountPrice: 0,
  sizeOptions: [{ label: "100ml", stock: 0 }],
});

const createNote = (stage = "top") => ({
  label: "",
  stage,
  strength: 50,
});

const initialForm = {
  title: "",
  sku: "",
  brand: "",
  category: "Unisex",
  gender: "unisex",
  productType: "original",
  linkedProductId: "",
  description: "",
  featured: false,
  purchaseOptions: [createPurchaseOption("original", true), createPurchaseOption("inspired")],
  fragranceNotes: [createNote("top"), createNote("middle"), createNote("base")],
};

function getDiscountPercent(price, discountPrice) {
  const basePrice = Number(price || 0);
  const offerPrice = Number(discountPrice || 0);

  if (!basePrice || offerPrice <= 0 || offerPrice >= basePrice) {
    return 0;
  }

  return Math.round(((basePrice - offerPrice) / basePrice) * 100);
}

function getDiscountPrice(price, discountPercent) {
  const basePrice = Number(price || 0);
  const percent = Math.max(0, Math.min(100, Number(discountPercent || 0)));

  if (!basePrice || !percent) {
    return 0;
  }

  return Math.round(basePrice - (basePrice * percent) / 100);
}

function normalizePurchaseOptions(product) {
  const mapped = (product.purchaseOptions?.length
    ? product.purchaseOptions
    : [
        {
          type: product.productType || "original",
          label: product.productType === "inspired" ? "Inspired" : "Original",
          sku: product.sku || "",
          price: product.price || 0,
          discountPrice: product.discountPrice || 0,
          sizeOptions: product.sizeOptions?.length
            ? product.sizeOptions
            : [{ label: product.size || "100ml", stock: Number(product.stock ?? 0) }],
        },
      ]
  ).map((option) => {
    const discountPrice = Number(option.discountPrice || 0);
    const price = Number(option.price || 0);

    return {
      type: option.type === "inspired" ? "inspired" : "original",
      enabled: true,
      label: option.label || (option.type === "inspired" ? "Inspired" : "Original"),
      sku: option.sku || "",
      price,
      discountPrice,
      discountPercent: getDiscountPercent(price, discountPrice),
      sizeOptions: option.sizeOptions?.length
        ? option.sizeOptions.map((item) => ({
            label: item.label || "",
            stock: Number(item.stock ?? 0),
          }))
        : [{ label: product.size || "100ml", stock: Number(product.stock ?? 0) }],
    };
  });

  return ["original", "inspired"].map((type) => mapped.find((option) => option.type === type) || createPurchaseOption(type));
}

function buildFormState(product) {
  if (!product) {
    return initialForm;
  }

  const productType = product.productType || product.defaultPurchaseType || "original";

  return {
    title: product.title || product.name || "",
    sku: product.sku || "",
    brand: product.brand || "",
    category: product.category || "Unisex",
    gender: product.gender || "unisex",
    productType,
    linkedProductId: product.linkedProductId || "",
    description: product.description || "",
    featured: Boolean(product.featured),
    fragranceNotes: product.fragranceNotes?.length
      ? product.fragranceNotes.map((note, index) => ({
          label: note.label || "",
          stage: note.stage || noteStages[index] || "top",
          strength: Number(note.strength ?? 50),
        }))
      : [createNote("top"), createNote("middle"), createNote("base")],
    purchaseOptions: syncPurchaseOptionsForType(normalizePurchaseOptions(product), productType),
  };
}

function normalizeExistingImages(product) {
  return (product?.images?.length ? product.images : product?.image ? [product.image] : []).map((src, index) => ({
    id: `existing-${index}`,
    src,
    file: null,
    uploaded: true,
  }));
}

function buildProductMode(purchaseOptions = []) {
  const enabled = purchaseOptions.filter((option) => option.enabled).map((option) => option.type);
  if (enabled.length === 2) {
    return "both";
  }
  return enabled[0] || "original";
}

function syncPurchaseOptionsForType(purchaseOptions = [], productType = "original") {
  return purchaseOptions.map((option) => ({
    ...option,
    enabled: option.type === productType,
  }));
}

function DescriptionToolbarButton({ label, onClick }) {
  return (
    <button type="button" className="admin-inline-button px-4 py-2 text-[11px]" onClick={onClick}>
      {label}
    </button>
  );
}

export function AdminCreateProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { products, createProduct, updateProduct, uploadAdminImage } = useStore();
  const existingProduct = id ? products.find((product) => product._id === id) : null;
  const isEditMode = Boolean(existingProduct);
  const editorKey = existingProduct?._id || "new";
  const returnTab = searchParams.get("tab") || "products";
  const returnToAdminPath = `/admin?tab=${encodeURIComponent(returnTab)}`;

  if (id && !existingProduct) {
    return (
      <RouteGuard adminOnly>
        <section className="min-h-screen bg-[#050505] px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Link to={returnToAdminPath} className="admin-dark-button mb-6 inline-flex px-5 py-3 text-xs">
              <FiArrowLeft size={15} />
              <span className="ml-2">Back to Admin</span>
            </Link>
            <div className="admin-soft-panel text-[#5d4a38]/75">
              Loading product editor...
            </div>
          </div>
        </section>
      </RouteGuard>
    );
  }

  return (
    <ProductEditorForm
      key={editorKey}
      existingProduct={existingProduct}
      isEditMode={isEditMode}
      navigate={navigate}
      returnToAdminPath={returnToAdminPath}
      createProduct={createProduct}
      updateProduct={updateProduct}
      uploadAdminImage={uploadAdminImage}
    />
  );
}

function ProductEditorForm({
  existingProduct,
  isEditMode,
  navigate,
  returnToAdminPath,
  createProduct,
  updateProduct,
  uploadAdminImage,
}) {
  const { products, categories } = useStore();
  const [form, setForm] = useState(() => buildFormState(existingProduct));
  const [images, setImages] = useState(() => normalizeExistingImages(existingProduct));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const productMode = useMemo(() => buildProductMode(form.purchaseOptions), [form.purchaseOptions]);
  const linkedProductOptions = useMemo(
    () =>
      products.filter(
        (product) =>
          product._id !== existingProduct?._id &&
          product.productType === (form.productType === "original" ? "inspired" : "original"),
      ),
    [products, existingProduct?._id, form.productType],
  );

  const totalStock = useMemo(
    () =>
      form.purchaseOptions
        .filter((option) => option.enabled)
        .reduce(
          (sum, option) => sum + option.sizeOptions.reduce((optionSum, item) => optionSum + Number(item.stock || 0), 0),
          0,
        ),
    [form.purchaseOptions],
  );

  const groupedNotes = useMemo(
    () =>
      noteStages.map((stage) => ({
        stage,
        items: form.fragranceNotes.filter((note) => note.stage === stage),
      })),
    [form.fragranceNotes],
  );
  const categoryOptions = useMemo(() => {
    const baseOptions = (categories.length ? categories : defaultCategoryOptions).map((category) => ({
      label: category.name || "",
      value: category.name || category.value || "",
    }));

    if (form.category && !baseOptions.some((option) => option.value === form.category)) {
      return [{ label: form.category, value: form.category }, ...baseOptions];
    }

    return baseOptions;
  }, [categories, form.category]);

  const updatePurchaseOption = (type, updater) => {
    setForm((current) => ({
      ...current,
      purchaseOptions: current.purchaseOptions.map((option) => (option.type === type ? updater(option) : option)),
    }));
  };

  const setProductMode = (mode) => {
    setForm((current) => ({
      ...current,
      productType: mode,
      linkedProductId: "",
      purchaseOptions: syncPurchaseOptionsForType(current.purchaseOptions, mode),
    }));
  };

  const updateOptionDiscountPercent = (type, nextPercent) => {
    updatePurchaseOption(type, (current) => {
      const discountPercent = Number(nextPercent || 0);
      return {
        ...current,
        discountPercent,
        discountPrice: getDiscountPrice(current.price, discountPercent),
      };
    });
  };

  const updateOptionPrice = (type, nextPrice) => {
    updatePurchaseOption(type, (current) => {
      const price = Number(nextPrice || 0);
      return {
        ...current,
        price,
        discountPrice: getDiscountPrice(price, current.discountPercent),
      };
    });
  };

  const applyDescriptionSnippet = (snippet) => {
    setForm((current) => ({
      ...current,
      description: `${current.description}${current.description ? "\n" : ""}${snippet}`,
    }));
  };

  const handleImageSelection = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    const nextImages = files.map((file, index) => ({
      id: `new-${Date.now()}-${index}`,
      src: URL.createObjectURL(file),
      file,
      uploaded: false,
    }));

    setImages((current) => [...current, ...nextImages]);
    event.target.value = "";
  };

  const removeImage = (imageId) => {
    setImages((current) => current.filter((item) => item.id !== imageId));
  };

  const updateNote = (noteIndex, updater) => {
    setForm((current) => ({
      ...current,
      fragranceNotes: current.fragranceNotes.map((note, index) => (index === noteIndex ? updater(note) : note)),
    }));
  };

  const addNote = (stage) => {
    setForm((current) => ({
      ...current,
      fragranceNotes: [...current.fragranceNotes, createNote(stage)],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!images.length) {
      toast.error("Please upload at least one product image");
      return;
    }

    const normalizedPurchaseOptions = form.purchaseOptions
      .filter((option) => option.enabled)
      .map((option) => ({
        type: option.type,
        label: option.label.trim() || (option.type === "inspired" ? "Inspired" : "Original"),
        sku: option.sku.trim(),
        price: Number(option.price || 0),
        discountPrice: getDiscountPrice(option.price, option.discountPercent),
        sizeOptions: option.sizeOptions
          .map((item) => ({
            label: item.label.trim(),
            stock: Number(item.stock || 0),
          }))
          .filter((item) => item.label),
      }))
      .filter((option) => option.sizeOptions.length);

    if (!normalizedPurchaseOptions.length) {
      toast.error("Enable at least one product type with size and stock");
      return;
    }

    try {
      setIsSubmitting(true);

      const uploadedImages = await Promise.all(
        images.map(async (item) => {
          if (item.uploaded || !item.file) {
            return item.src;
          }

          const uploaded = await uploadAdminImage(item.file);
          return uploaded.path;
        }),
      );

      const payload = {
        title: form.title.trim(),
        sku: form.sku.trim(),
        brand: form.brand.trim(),
        category: form.category.trim(),
        gender: form.gender,
        linkedProduct: form.linkedProductId || null,
        description: form.description.trim(),
        featured: Boolean(form.featured),
        images: uploadedImages,
        purchaseOptions: normalizedPurchaseOptions,
        fragranceNotes: form.fragranceNotes
          .map((note) => ({
            label: note.label.trim(),
            stage: note.stage,
            strength: Number(note.strength ?? 50),
          }))
          .filter((note) => note.label),
      };

      if (isEditMode) {
        await updateProduct(existingProduct._id, payload);
        toast.success("Product updated");
      } else {
        await createProduct(payload);
        toast.success("Product created");
      }

      navigate(returnToAdminPath);
    } catch (error) {
      toast.error(error.message || "Unable to save product");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RouteGuard adminOnly>
      <section className="admin-shell min-h-screen px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1440px]">
          <Link to={returnToAdminPath} className="admin-secondary-button mb-6 inline-flex px-5 py-3 text-xs">
            <FiArrowLeft size={15} />
            <span className="ml-2">Back to Admin</span>
          </Link>

          <div className="admin-soft-panel admin-product-editor">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{isEditMode ? "Update product" : "Create product"}</p>
                <h1 className="mt-3 font-display text-5xl text-slate-900">{isEditMode ? "Edit perfume" : "New perfume"}</h1>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-500">
                  Manage pricing, notes, images, product type, and stock from one simplified editor.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-5 py-4">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Mode</p>
                  <p className="mt-2 font-display text-3xl text-slate-900">{isEditMode ? "Edit" : "Create"}</p>
                </div>
                <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-5 py-4">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Type</p>
                  <p className="mt-2 font-display text-3xl text-slate-900 capitalize">{form.productType}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 grid gap-6">
              <div className="admin-row-card overflow-hidden">
                <div className="rounded-[24px] border border-[#d3b98d]/24 bg-[radial-gradient(circle_at_top_left,rgba(198,161,91,0.14),transparent_28%),linear-gradient(135deg,rgba(255,247,234,0.92),rgba(245,236,224,0.72))] p-4 sm:p-5">
                  <p className="text-[10px] uppercase tracking-[0.34em] text-[#a8854d]">Product Type</p>
                  <h2 className="mt-2 font-display text-[2.2rem] leading-none text-[#18130f] sm:text-[2.7rem]">Choose perfume type</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5d4a38]/78">
                    Keep this simple: select whether this product is the original bottle or the inspired version.
                  </p>

                  <div className="mt-4 flex w-full max-w-[760px] rounded-full border border-[#d3b98d]/30 bg-[linear-gradient(180deg,rgba(243,232,214,0.96),rgba(231,218,197,0.96))] p-[3px] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]">
                    {perfumeTypeModes.map((mode) => {
                      const active = form.productType === mode.value;
                      return (
                        <button
                          key={mode.value}
                          type="button"
                          onClick={() => setProductMode(mode.value)}
                          className={`flex-1 rounded-full px-4 py-1.5 text-center text-xs font-semibold transition duration-300 sm:px-5 sm:py-2 sm:text-sm ${
                            active
                              ? "bg-[linear-gradient(135deg,#f2d39e,#c9974e)] text-[#1f160f] shadow-[0_8px_18px_rgba(173,132,81,0.24)]"
                              : "text-[#6b5640] hover:text-[#18130f]"
                          }`}
                        >
                          {mode.label}
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-3 text-sm leading-6 text-[#5d4a38]/75">
                    {perfumeTypeModes.find((mode) => mode.value === form.productType)?.copy}
                  </p>
                </div>

                <div className="mt-6 grid gap-6">
                  <div className="admin-row-card">
                  <p className="text-xs uppercase tracking-[0.26em] text-[#c6a15b]">Product Management</p>
                  <h2 className="mt-3 font-display text-4xl text-[#18130f]">Core product fields</h2>
                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <input
                      className="field-input"
                      placeholder="Product Name"
                      value={form.title}
                      onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                      required
                    />
                    <input
                      className="field-input"
                      placeholder="SKU / Product code"
                      value={form.sku}
                      onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))}
                    />
                    <input
                      className="field-input"
                      placeholder="Brand name"
                      value={form.brand}
                      onChange={(event) => setForm((current) => ({ ...current, brand: event.target.value }))}
                      required
                    />
                    <select
                      className="field-input"
                      value={form.category}
                      onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                    >
                      {categoryOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <select
                      className="field-input"
                      value={form.gender}
                      onChange={(event) => setForm((current) => ({ ...current, gender: event.target.value }))}
                    >
                      {genderOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[22px] border border-[#221912]/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0.46))] p-5">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#5d4a38]/70">Category</p>
                      <p className="mt-3 font-display text-2xl text-[#8a6528]">{form.category}</p>
                    </div>
                    <div className="rounded-[22px] border border-[#221912]/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0.46))] p-5">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#5d4a38]/70">Gender</p>
                      <p className="mt-3 font-display text-2xl capitalize text-[#8a6528]">{form.gender}</p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-[22px] border border-[#221912]/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0.46))] p-5">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#5d4a38]/70">Quantity</p>
                    <p className="mt-3 font-display text-2xl text-[#8a6528]">{totalStock} in stock</p>
                  </div>
                </div>

                {form.productType === "inspired" ? (
                  <div className="admin-row-card">
                    <div className="rounded-[22px] border border-[#c6a15b]/18 bg-[linear-gradient(180deg,rgba(242,230,201,0.52),rgba(232,219,195,0.36))] p-5">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#a8854d]">Link Original Perfume</p>
                      <p className="mt-2 max-w-3xl text-sm text-[#5d4a38]/78">
                        Choose the original perfume this inspired perfume should point to. The product page will then show a toggle between original and inspired.
                      </p>
                      <select
                        className="field-input mt-4"
                        value={form.linkedProductId}
                        onChange={(event) => setForm((current) => ({ ...current, linkedProductId: event.target.value }))}
                      >
                        <option value="">Select original perfume</option>
                        {linkedProductOptions.map((product) => (
                          <option key={product._id} value={product._id}>
                            {product.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : null}
                </div>
              </div>

              <div className="grid gap-5">
                {form.purchaseOptions
                  .filter((option) => option.type === form.productType)
                  .map((option) => (
                    <div key={option.type} className="admin-row-card min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs uppercase tracking-[0.26em] text-[#c6a15b]">{option.type === "inspired" ? "Inspired" : "Original"} product</p>
                        <p className="mt-2 text-sm text-[#5d4a38]/75">Price, discount, SKU, and stock for this version.</p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-4">
                        <input
                          className="field-input"
                          placeholder="Type label"
                          value={option.label}
                          onChange={(event) => updatePurchaseOption(option.type, (current) => ({ ...current, label: event.target.value }))}
                        />
                        <div className="grid gap-4 md:grid-cols-2">
                          <input
                            className="field-input"
                            placeholder="SKU"
                            value={option.sku}
                            onChange={(event) => updatePurchaseOption(option.type, (current) => ({ ...current, sku: event.target.value }))}
                          />
                          <input
                            type="number"
                            className="field-input"
                            placeholder="Price"
                            value={option.price > 0 ? option.price : ""}
                            onChange={(event) => updateOptionPrice(option.type, event.target.value)}
                          />
                        </div>
                        <div className="admin-row-card min-w-0 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs uppercase tracking-[0.22em] text-[#c6a15b]">Manage stock</p>
                              <p className="mt-2 text-sm text-[#5d4a38]/75">Quantity is tracked per bottle size.</p>
                            </div>
                            <button
                              type="button"
                              className="admin-inline-button shrink-0"
                              onClick={() =>
                                updatePurchaseOption(option.type, (current) => ({
                                  ...current,
                                  sizeOptions: [...current.sizeOptions, { label: "", stock: 0 }],
                                }))
                              }
                            >
                              <FiPlus size={14} />
                              <span className="ml-2">Add Size</span>
                            </button>
                          </div>

                          <div className="mt-4 space-y-4">
                            {option.sizeOptions.map((item, index) => (
                              <div key={`${option.type}-size-${index}`} className="admin-row-card grid min-w-0 gap-4 p-4 sm:grid-cols-[1fr_150px_auto]">
                                <input
                                  className="field-input"
                                  placeholder="Size label"
                                  value={item.label}
                                  onChange={(event) =>
                                    updatePurchaseOption(option.type, (current) => ({
                                      ...current,
                                      sizeOptions: current.sizeOptions.map((entry, entryIndex) =>
                                        entryIndex === index ? { ...entry, label: event.target.value } : entry,
                                      ),
                                    }))
                                  }
                                />
                                <input
                                  type="number"
                                  min="0"
                                  className="field-input"
                                  placeholder="Quantity"
                                  value={Number(item.stock) > 0 ? item.stock : ""}
                                  onChange={(event) =>
                                    updatePurchaseOption(option.type, (current) => ({
                                      ...current,
                                      sizeOptions: current.sizeOptions.map((entry, entryIndex) =>
                                        entryIndex === index ? { ...entry, stock: event.target.value } : entry,
                                      ),
                                    }))
                                  }
                                />
                                <button
                                  type="button"
                                  className="admin-inline-button justify-center"
                                  onClick={() =>
                                    updatePurchaseOption(option.type, (current) => ({
                                      ...current,
                                      sizeOptions:
                                        current.sizeOptions.length > 1
                                          ? current.sizeOptions.filter((_, entryIndex) => entryIndex !== index)
                                          : [{ label: "100ml", stock: 0 }],
                                    }))
                                  }
                                >
                                  Remove
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="admin-row-card">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.26em] text-[#c6a15b]">Description</p>
                    <h2 className="mt-3 font-display text-4xl text-[#18130f]">Rich text product description</h2>
                    <p className="mt-2 text-sm text-[#5d4a38]/75">Use line breaks and simple HTML like `&lt;strong&gt;`, `&lt;em&gt;`, or bullet lines for richer product content.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <DescriptionToolbarButton label="Bold" onClick={() => applyDescriptionSnippet("<strong>Highlight</strong>")} />
                    <DescriptionToolbarButton label="Italic" onClick={() => applyDescriptionSnippet("<em>Detail</em>")} />
                    <DescriptionToolbarButton label="List" onClick={() => applyDescriptionSnippet("<ul><li>Note one</li><li>Note two</li></ul>")} />
                    <DescriptionToolbarButton label="Break" onClick={() => applyDescriptionSnippet("<br /><br />")} />
                  </div>
                </div>

                <textarea
                  rows="8"
                  className="field-input mt-5"
                  placeholder="Rich text description"
                  value={form.description}
                  onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  required
                />
              </div>

              <div className="admin-row-card">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.26em] text-[#c6a15b]">Notes</p>
                    <h2 className="mt-3 font-display text-4xl text-[#18130f]">Top, middle, and base notes</h2>
                  </div>
                </div>

                <div className="mt-6 grid gap-5 xl:grid-cols-3">
                  {groupedNotes.map((group) => (
                    <div key={group.stage} className="admin-row-card min-w-0 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">{group.stage} notes</p>
                        <button type="button" className="admin-inline-button px-4 py-2 text-[11px]" onClick={() => addNote(group.stage)}>
                          Add
                        </button>
                      </div>

                      <div className="mt-4 space-y-4">
                        {group.items.map((note) => {
                          const noteIndex = form.fragranceNotes.indexOf(note);
                          return (
                            <div key={`${group.stage}-${noteIndex}`} className="admin-row-card flex min-w-0 flex-col gap-3 p-4">
                              <input
                                className="field-input"
                                placeholder="Note label"
                                value={note.label}
                                onChange={(event) => updateNote(noteIndex, (current) => ({ ...current, label: event.target.value }))}
                              />
                              <input
                                type="number"
                                min="0"
                                max="100"
                                className="field-input"
                                placeholder="Strength %"
                                value={note.strength}
                                onChange={(event) => updateNote(noteIndex, (current) => ({ ...current, strength: event.target.value }))}
                              />
                              <button
                                type="button"
                                className="admin-inline-button justify-center"
                                onClick={() =>
                                  setForm((current) => ({
                                    ...current,
                                    fragranceNotes:
                                      current.fragranceNotes.length > 1
                                        ? current.fragranceNotes.filter((_, index) => index !== noteIndex)
                                        : [createNote("top"), createNote("middle"), createNote("base")],
                                  }))
                                }
                              >
                                Remove
                              </button>
                            </div>
                          );
                        })}
                        {!group.items.length ? <p className="text-sm text-[#5d4a38]/65">No {group.stage} notes yet.</p> : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-row-card">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.26em] text-[#c6a15b]">Images</p>
                    <h2 className="mt-3 font-display text-4xl text-[#18130f]">Multiple uploads</h2>
                  </div>
                  <label className="admin-inline-button cursor-pointer px-5 py-3">
                    <FiImage size={14} />
                    <span className="ml-2">Upload images</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageSelection} />
                  </label>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {images.map((image, index) => (
                    <div key={image.id} className="overflow-hidden rounded-[24px] border border-[#221912]/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0.46))]">
                      <img src={image.src} alt={`Preview ${index + 1}`} className="aspect-[4/5] w-full object-cover" />
                      <div className="flex items-center justify-between gap-3 p-4">
                        <p className="text-[10px] uppercase tracking-[0.22em] text-[#5d4a38]/70">{index === 0 ? "Cover image" : `Image ${index + 1}`}</p>
                        <button type="button" className="admin-inline-button px-3 py-2 text-[11px]" onClick={() => removeImage(image.id)}>
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {!images.length ? (
                    <div className="flex min-h-[220px] items-center justify-center rounded-[24px] border border-dashed border-[#d3b98d]/35 bg-[linear-gradient(180deg,rgba(255,255,255,0.56),rgba(255,255,255,0.32))] text-sm text-[#5d4a38]/70 sm:col-span-2 xl:col-span-4">
                      Image previews will appear here
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-[#5d4a38]/78">
                <label className="inline-flex items-center gap-3 rounded-full border border-[#221912]/10 bg-white/58 px-4 py-2 transition duration-300 hover:border-[#c6a15b]/30 hover:bg-white/84">
                  <input
                    type="checkbox"
                    checked={Boolean(form.featured)}
                    onChange={(event) => setForm((current) => ({ ...current, featured: event.target.checked }))}
                  />
                  <span>Featured product</span>
                </label>
              </div>

              <button type="submit" className="admin-primary-button justify-center">
                {isSubmitting ? (isEditMode ? "Saving..." : "Creating...") : (isEditMode ? "Save Product" : "Create Product")}
              </button>
            </form>
          </div>
        </div>
      </section>
    </RouteGuard>
  );
}
