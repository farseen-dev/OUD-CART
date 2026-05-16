import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiImage } from "react-icons/fi";
import { Link, useNavigate, useParams } from "react-router";
import { RouteGuard } from "../components/common/RouteGuard";
import { useStore } from "../contexts/StoreContext";

const createPurchaseOption = (type = "original", enabled = false) => ({
  type,
  enabled,
  label: type === "inspired" ? "Inspired" : "Original",
  sku: "",
  price: 0,
  discountPrice: 0,
  sizeOptions: [{ label: "100ml", price: 0, discountPrice: 0, stock: 0 }],
});

const initialForm = {
  title: "",
  sku: "",
  brand: "",
  category: "Original Perfumes",
  gender: "unisex",
  description: "",
  featured: false,
  fragranceNotes: [{ label: "", strength: 50 }],
  purchaseOptions: [createPurchaseOption("original", true), createPurchaseOption("inspired")],
};

function buildFormState(product) {
  if (!product) {
    return initialForm;
  }

  return {
    title: product.title || product.name,
    sku: product.sku || "",
    brand: product.brand || "",
    category: product.category || "Original Perfumes",
    gender: product.gender || "unisex",
    description: product.description || "",
    featured: Boolean(product.featured),
    fragranceNotes: product.fragranceNotes?.length
      ? product.fragranceNotes.map((note) => ({
          label: note.label || "",
          strength: Number(note.strength ?? 50),
        }))
      : [{ label: "", strength: 50 }],
    purchaseOptions: normalizePurchaseOptions(product),
  };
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
          : [{ label: product.size || "100ml", price: product.price || 0, discountPrice: product.discountPrice || 0, stock: Number(product.stock ?? 0) }],
        },
      ]
  ).map((option) => ({
    type: option.type === "inspired" ? "inspired" : "original",
    enabled: true,
    label: option.label || (option.type === "inspired" ? "Inspired" : "Original"),
    sku: option.sku || "",
    price: Number(option.price || 0),
    discountPrice: Number(option.discountPrice || 0),
    sizeOptions: option.sizeOptions?.length
      ? option.sizeOptions.map((item) => ({
          label: item.label || "",
          price: Number(item.price ?? option.price ?? 0),
          discountPrice: Number(item.discountPrice ?? option.discountPrice ?? 0),
          stock: Number(item.stock ?? 0),
        }))
      : [{ label: product.size || "100ml", price: Number(option.price || product.price || 0), discountPrice: Number(option.discountPrice || product.discountPrice || 0), stock: Number(product.stock ?? 0) }],
  }));

  return ["original", "inspired"].map((type) => mapped.find((option) => option.type === type) || createPurchaseOption(type));
}

export function AdminCreateProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, createProduct, updateProduct, uploadAdminImage } = useStore();
  const existingProduct = id ? products.find((product) => product._id === id) : null;
  const isEditMode = Boolean(existingProduct);
  const editorKey = existingProduct?._id || "new";

  if (id && !existingProduct) {
    return (
      <RouteGuard adminOnly>
        <section className="min-h-screen bg-[#050505] px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <Link to="/admin" className="admin-dark-button mb-6 inline-flex px-5 py-3 text-xs">
              <FiArrowLeft size={15} />
              <span className="ml-2">Back to Admin</span>
            </Link>
            <div className="rounded-[30px] border border-white/10 bg-[rgba(8,8,8,0.82)] p-6 text-white/70 backdrop-blur-2xl">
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
  createProduct,
  updateProduct,
  uploadAdminImage,
}) {
  const [form, setForm] = useState(() => buildFormState(existingProduct));
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(existingProduct?.image || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updatePurchaseOption = (type, updater) => {
    setForm((current) => ({
      ...current,
      purchaseOptions: current.purchaseOptions.map((option) => (option.type === type ? updater(option) : option)),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!imageFile && !preview) {
      toast.error("Please upload a product image");
      return;
    }

    const normalizedPurchaseOptions = form.purchaseOptions
      .filter((option) => option.enabled)
      .map((option) => ({
        ...option,
        label: option.label.trim() || (option.type === "inspired" ? "Inspired" : "Original"),
        sku: option.sku.trim(),
        price: Number(option.price || 0),
        discountPrice: Number(option.discountPrice || 0),
        sizeOptions: option.sizeOptions
          .map((item) => ({
            label: item.label.trim(),
            price: Number(item.price || option.price || 0),
            discountPrice: Number(item.discountPrice || option.discountPrice || 0),
            stock: Number(item.stock || 0),
          }))
          .filter((item) => item.label),
      }))
      .filter((option) => option.sizeOptions.length);

    if (!normalizedPurchaseOptions.length) {
      toast.error("Enable at least one option with size and stock");
      return;
    }

    try {
      setIsSubmitting(true);
      const uploaded = imageFile ? await uploadAdminImage(imageFile) : { path: preview };
      const payload = {
        title: form.title,
        sku: form.sku,
        brand: form.brand,
        category: form.category,
        gender: form.gender,
        description: form.description,
        featured: form.featured,
        purchaseOptions: normalizedPurchaseOptions,
        images: [uploaded.path],
        fragranceNotes: form.fragranceNotes
          .map((note) => ({
            label: note.label.trim(),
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
      navigate("/admin");
    } catch (error) {
      toast.error(error.message || "Unable to save product");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RouteGuard adminOnly>
      <section className="admin-shell min-h-screen px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Link to="/admin" className="admin-secondary-button mb-6 inline-flex px-5 py-3 text-xs">
            <FiArrowLeft size={15} />
            <span className="ml-2">Back to Admin</span>
          </Link>

          <div className="admin-editor-panel">
            <p className="text-xs uppercase tracking-[0.34em] text-[#d8ba88]">{isEditMode ? "Update Product" : "Create Product"}</p>
            <h1 className="mt-3 font-display text-5xl text-white">{isEditMode ? "Edit Perfume" : "New Perfume"}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/62">
              Create one perfume and offer it as Original, Inspired, or both. Each option can have its own price and stock.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 grid gap-6">
              <div className="grid gap-4 md:grid-cols-2">
                <input className="field-input" placeholder="Title" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required />
                <input className="field-input" placeholder="Master SKU (optional)" value={form.sku} onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))} />
                <input className="field-input" placeholder="Brand" value={form.brand} onChange={(event) => setForm((current) => ({ ...current, brand: event.target.value }))} required />
                <input className="field-input" placeholder="Category" value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} required />
                <select className="field-input" value={form.gender} onChange={(event) => setForm((current) => ({ ...current, gender: event.target.value }))}>
                  <option value="unisex">Unisex</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                </select>
              </div>

              <textarea rows="5" className="field-input" placeholder="Description" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required />

              <div className="grid gap-5 xl:grid-cols-2">
                {form.purchaseOptions.map((option) => (
                  <div key={option.type} className="admin-editor-card min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs uppercase tracking-[0.26em] text-[#c6a15b]">{option.type === "inspired" ? "Inspired Option" : "Original Option"}</p>
                        <p className="mt-2 text-sm text-white/55">Set label, price, and stock for this perfume version.</p>
                      </div>
                      <label className="inline-flex shrink-0 items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/78">
                        <input
                          type="checkbox"
                          checked={option.enabled}
                          onChange={(event) => updatePurchaseOption(option.type, (current) => ({ ...current, enabled: event.target.checked }))}
                        />
                        <span>Enabled</span>
                      </label>
                    </div>

                    {option.enabled ? (
                      <div className="mt-5 grid min-w-0 gap-4">
                        <input
                          className="field-input"
                          placeholder="Option label"
                          value={option.label}
                          onChange={(event) => updatePurchaseOption(option.type, (current) => ({ ...current, label: event.target.value }))}
                        />
                        <input
                          className="field-input"
                          placeholder="Option SKU (optional)"
                          value={option.sku}
                          onChange={(event) => updatePurchaseOption(option.type, (current) => ({ ...current, sku: event.target.value }))}
                        />
                        <div className="grid gap-4 md:grid-cols-2">
                          <input
                            type="number"
                            className="field-input"
                            placeholder="Price"
                            value={option.price}
                            onChange={(event) => updatePurchaseOption(option.type, (current) => ({ ...current, price: event.target.value }))}
                            required={option.enabled}
                          />
                          <input
                            type="number"
                            className="field-input"
                            placeholder="Discount Price"
                            value={option.discountPrice}
                            onChange={(event) => updatePurchaseOption(option.type, (current) => ({ ...current, discountPrice: event.target.value }))}
                          />
                        </div>

                        <div className="admin-editor-card min-w-0 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs uppercase tracking-[0.22em] text-[#c6a15b]">Sizes And Stock</p>
                              <p className="mt-2 text-sm text-white/55">Use separate stock for this option.</p>
                            </div>
                            <button
                              type="button"
                              className="admin-inline-button shrink-0"
                              onClick={() =>
                                updatePurchaseOption(option.type, (current) => ({
                                  ...current,
                                  sizeOptions: [...current.sizeOptions, { label: "", price: current.price || 0, discountPrice: current.discountPrice || 0, stock: 0 }],
                                }))
                              }
                            >
                              Add Size
                            </button>
                          </div>

                          <div className="mt-4 space-y-4">
                            {option.sizeOptions.map((item, index) => (
                              <div
                                key={`${option.type}-size-${index}`}
                                className="admin-editor-card grid min-w-0 gap-4 p-4 sm:grid-cols-2"
                              >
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
                                  placeholder="Price"
                                  value={item.price ?? ""}
                                  onChange={(event) =>
                                    updatePurchaseOption(option.type, (current) => ({
                                      ...current,
                                      sizeOptions: current.sizeOptions.map((entry, entryIndex) =>
                                        entryIndex === index ? { ...entry, price: event.target.value } : entry,
                                      ),
                                    }))
                                  }
                                />
                                <input
                                  type="number"
                                  min="0"
                                  className="field-input"
                                  placeholder="Discount"
                                  value={item.discountPrice ?? ""}
                                  onChange={(event) =>
                                    updatePurchaseOption(option.type, (current) => ({
                                      ...current,
                                      sizeOptions: current.sizeOptions.map((entry, entryIndex) =>
                                        entryIndex === index ? { ...entry, discountPrice: event.target.value } : entry,
                                      ),
                                    }))
                                  }
                                />
                                <input
                                  type="number"
                                  min="0"
                                  className="field-input"
                                  placeholder="Stock"
                                  value={item.stock}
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
                                  className="admin-inline-button min-w-0 justify-center sm:col-span-2"
                                  onClick={() =>
                                    updatePurchaseOption(option.type, (current) => ({
                                      ...current,
                                      sizeOptions:
                                        current.sizeOptions.length > 1
                                          ? current.sizeOptions.filter((_, entryIndex) => entryIndex !== index)
                                          : [{ label: "100ml", price: current.price || 0, discountPrice: current.discountPrice || 0, stock: 0 }],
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
                    ) : null}
                  </div>
                ))}
              </div>

              <div className="admin-editor-card">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.26em] text-[#c6a15b]">Fragrance Notes</p>
                    <p className="mt-2 text-sm text-white/55">Add the visible notes and their strength percentage.</p>
                  </div>
                  <button
                    type="button"
                    className="admin-inline-button px-5 py-2 text-[11px]"
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        fragranceNotes: [...current.fragranceNotes, { label: "", strength: 50 }],
                      }))
                    }
                  >
                    Add +
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  {form.fragranceNotes.map((note, index) => (
                    <div key={`note-${index}`} className="admin-editor-card flex min-w-0 flex-col gap-4 p-4 md:flex-row md:items-stretch">
                      <input
                        className="field-input md:flex-1"
                        placeholder="Note label"
                        value={note.label}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            fragranceNotes: current.fragranceNotes.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, label: event.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className="field-input md:w-[180px] md:shrink-0"
                        placeholder="Strength %"
                        value={note.strength}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            fragranceNotes: current.fragranceNotes.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, strength: event.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="admin-inline-button min-w-0 md:w-[120px] md:shrink-0"
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            fragranceNotes:
                              current.fragranceNotes.length > 1
                                ? current.fragranceNotes.filter((_, itemIndex) => itemIndex !== index)
                                : [{ label: "", strength: 50 }],
                          }))
                        }
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
                <label className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed border-white/12 bg-black/20 p-6 text-center">
                  <FiImage size={30} className="text-[#f0d7a1]" />
                  <p className="mt-4 text-sm text-white/70">Upload product image</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/40">Cloudinary hosted</p>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      setImageFile(file || null);
                      setPreview(file ? URL.createObjectURL(file) : "");
                    }}
                  />
                </label>

                <div className="overflow-hidden rounded-[24px] border border-white/10 bg-black/20">
                  {preview ? <img src={preview} alt="Preview" className="h-full min-h-[220px] w-full object-cover" /> : <div className="flex h-full min-h-[220px] items-center justify-center text-sm text-white/40">Image preview</div>}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-white/70">
                <label className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2">
                  <input
                    type="checkbox"
                    checked={Boolean(form.featured)}
                    onChange={(event) => setForm((current) => ({ ...current, featured: event.target.checked }))}
                  />
                  <span>Featured</span>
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
