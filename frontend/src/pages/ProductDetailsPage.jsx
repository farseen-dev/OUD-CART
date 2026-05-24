import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { FiClock, FiHeart, FiLayers, FiPackage, FiShare2, FiStar, FiVolume2 } from "react-icons/fi";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { Seo, buildProductJsonLd } from "../components/common/Seo";
import { StatusView } from "../components/common/StatusView";
import { api } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";
import { formatPrice } from "../utils/format";
import { createPageDescription } from "../utils/seo";

const RECENTLY_VIEWED_KEY = "noir-oudh-recently-viewed";

function getInspiredReference(product) {
  const match = String(product?.name || "").match(/inspired by\s+(.+)/i);
  return match ? match[1].trim() : "";
}

function deriveLongevity(product) {
  const strongestNote = Math.max(...(product.notes || []).map((note) => Number(note.strength || 0)), 0);
  if (product.rating >= 4.8 || strongestNote >= 85) return "10-12 hours";
  if (product.rating >= 4.4 || strongestNote >= 65) return "7-9 hours";
  return "4-6 hours";
}

function deriveProjection(product) {
  const strongestNote = Math.max(...(product.notes || []).map((note) => Number(note.strength || 0)), 0);
  if (strongestNote >= 85) return "Bold";
  if (strongestNote >= 65) return "Moderate";
  return "Soft";
}

function deriveIngredients(product) {
  const notes = (product.notes || []).map((note) => note.label).filter(Boolean);
  const baseIngredients = ["Alcohol Denat.", "Parfum", "Aqua"];
  return [...new Set([...baseIngredients, ...notes])];
}

function hasHtmlContent(value = "") {
  return /<\/?[a-z][\s\S]*>/i.test(String(value));
}

function renderDescriptionBlock(value = "") {
  if (hasHtmlContent(value)) {
    return <div className="mt-5 max-w-2xl text-[0.98rem] leading-7 text-white/72" dangerouslySetInnerHTML={{ __html: value }} />;
  }

  return <p className="mt-5 max-w-2xl text-[0.98rem] leading-7 text-white/72">{value}</p>;
}

function groupNotesByStage(notes = []) {
  const groups = {
    top: [],
    middle: [],
    base: [],
  };

  notes.forEach((note, index) => {
    const fallbackStage = index === 0 ? "top" : index === 1 ? "middle" : "base";
    const stage = note.stage || fallbackStage;
    if (!groups[stage]) {
      groups[stage] = [];
    }
    groups[stage].push(note);
  });

  return groups;
}

function getCardPrice(product) {
  return Number(product.discountPrice > 0 ? product.discountPrice : product.price || 0);
}

function DiscoveryCard({ item, variant = "compact" }) {
  const cardPrice = getCardPrice(item);

  return (
    <Link
      to={`/perfume/${item.slug}`}
      className="group relative block overflow-hidden rounded-[24px] border border-[#ad8451]/14 bg-[linear-gradient(180deg,rgba(20,15,11,0.98),rgba(8,7,6,0.98))] shadow-[0_18px_44px_rgba(0,0,0,0.18)] transition duration-500 hover:-translate-y-1 hover:border-[#c79d63]/34"
    >
      <div className="relative aspect-square overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,7,6,0.02)_0%,rgba(8,7,6,0.12)_40%,rgba(8,7,6,0.82)_100%)]" />
        <div className="absolute left-3 top-3 inline-flex rounded-full border border-white/10 bg-black/30 px-2.5 py-1.5 text-[9px] uppercase tracking-[0.24em] text-[#f0d7a1] backdrop-blur-md">
          {item.productType === "inspired" ? "Inspired" : "Original"}
        </div>
        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="rounded-[18px] border border-white/10 bg-[rgba(10,8,6,0.5)] p-3 backdrop-blur-md">
            <h3 className="font-display text-[1.55rem] leading-[0.95] text-[#fff7eb]">
            {item.name}
            </h3>
            <div className="mt-3 flex items-end justify-between gap-3 border-t border-white/10 pt-3">
              <p className="text-[9px] uppercase tracking-[0.2em] text-white/38">
                {item.brand || "Noir Oudh"}
              </p>
              <p className="text-lg text-[#f0d7a1]">{formatPrice(cardPrice)}</p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function RecentlyViewedSection({ items }) {
  if (!items.length) {
    return null;
  }

  return (
    <div className="mt-20">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="eyebrow">Recently Viewed</p>
          <h2 className="font-display text-4xl">Return to what caught your eye</h2>
        </div>
        <Link to="/shop" className="ghost-button">
          Browse More
        </Link>
      </div>
      <div className="grid max-w-[980px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <DiscoveryCard key={item._id} item={item} />
        ))}
      </div>
    </div>
  );
}

function ReviewComposer({ productId, isAuthenticated, onRequireAuth, onSubmitted }) {
  const [form, setForm] = useState({
    rating: 5,
    comment: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }

    if (!String(form.comment || "").trim()) {
      toast.error("Write a short review before submitting");
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post("/reviews", {
        product: productId,
        rating: form.rating,
        comment: form.comment.trim(),
      });
      setForm({ rating: 5, comment: "" });
      toast.success("Review submitted for approval");
      await onSubmitted?.();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-panel rounded-[28px] p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Write A Review</p>
          <h3 className="mt-3 font-display text-3xl text-[#fff7eb]">Share your wear experience</h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/58">
            Your review is submitted for approval before it appears publicly.
          </p>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-white/45">
          Verified buyers only
        </div>
      </div>

      <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Your Rating</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm((current) => ({ ...current, rating: value }))}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.18em] transition ${
                  form.rating === value
                    ? "border-[#c6a15b] bg-[#c6a15b]/14 text-[#f0d7a1]"
                    : "border-white/10 bg-white/5 text-white/62 hover:border-white/20"
                }`}
              >
                <FiStar size={13} className={form.rating >= value ? "text-[#f0d7a1]" : "text-white/35"} />
                {value}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          <textarea
            className="field-input min-h-[150px] resize-y"
            value={form.comment}
            onChange={(event) => setForm((current) => ({ ...current, comment: event.target.value }))}
            placeholder="How did it smell, perform, and feel on skin?"
            maxLength={600}
            required
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-white/45">
            {form.comment.length}/600 characters
          </p>
          <button type="submit" className="gold-button" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProductDetailsPage() {
  const { slug } = useParams();
  const {
    getProductBySlug,
    products,
    addToCart,
    toggleWishlist,
    wishlist,
    isBootstrapping,
  } = useStore();
  const product = getProductBySlug(slug);
  const relatedProducts = products
    .filter((item) => item.slug !== slug && (item.category === product?.category || item.productType === product?.productType || item.brand === product?.brand))
    .slice(0, 3);
  const [reviews, setReviews] = useState([]);

  const loadReviews = async () => {
    if (!product?._id) {
      setReviews([]);
      return;
    }

    try {
      const { data } = await api.get(`/reviews/product/${product._id}`);
      setReviews(data.reviews || []);
    } catch (_error) {
      setReviews([]);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [product?._id]);

  if (isBootstrapping) {
    return (
      <section className="page-shell py-14">
        <StatusView title="Opening the fragrance dossier" copy="Loading product details." />
      </section>
    );
  }

  if (!product) {
    return (
      <section className="page-shell py-14">
        <StatusView title="Perfume not found" copy="This fragrance may have been archived or renamed." />
      </section>
    );
  }

  return (
    <ProductDetailsContent
      key={product._id}
      product={product}
      relatedProducts={relatedProducts}
      reviews={reviews}
      products={products}
      addToCart={addToCart}
      toggleWishlist={toggleWishlist}
      wishlist={wishlist}
      onReloadReviews={loadReviews}
    />
  );
}

function ProductDetailsContent({ product, relatedProducts, reviews, products, addToCart, toggleWishlist, wishlist, onReloadReviews }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [activeImage, setActiveImage] = useState(product.gallery?.[0] || product.image || "");
  const [quantity, setQuantity] = useState(1);
  const [selectedPurchaseType, setSelectedPurchaseType] = useState(product.defaultPurchaseType || product.purchaseOptions?.[0]?.type || "original");
  const [selectedSize, setSelectedSize] = useState(
    product.purchaseOptions?.find((item) => item.type === (product.defaultPurchaseType || product.purchaseOptions?.[0]?.type || "original"))?.sizeOptions?.[0]?.label
      || product.sizeOptions?.[0]?.label
      || product.size
      || "",
  );
  const [zoomStyle, setZoomStyle] = useState({ transformOrigin: "50% 50%", transform: "scale(1)" });
  const [recentlyViewedSlugs, setRecentlyViewedSlugs] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(RECENTLY_VIEWED_KEY) || "[]");
    const next = [product.slug, ...stored.filter((item) => item !== product.slug)].slice(0, 6);
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
    setRecentlyViewedSlugs(next.filter((item) => item !== product.slug));
  }, [product.slug]);

  const selectedPurchaseOption =
    product.purchaseOptions?.find((item) => item.type === selectedPurchaseType)
    || product.purchaseOptions?.find((item) => item.type === product.defaultPurchaseType)
    || product.purchaseOptions?.[0]
    || null;
  const linkedCounterpart =
    products.find((item) => item._id === product.linkedProductId)
    || products.find((item) => item.linkedProductId === product._id && item.productType !== product.productType);
  const variantOptions = [
    product.productType === "original" ? product : linkedCounterpart,
    product.productType === "inspired" ? product : linkedCounterpart,
  ];
  const activeSizeOptions = selectedPurchaseOption?.sizeOptions?.length ? selectedPurchaseOption.sizeOptions : product.sizeOptions || [];
  const selectedSizeOption =
    activeSizeOptions.find((item) => item.label === selectedSize)
    || activeSizeOptions[0]
    || null;
  const availableStock = Number(selectedSizeOption?.stock ?? product.stock ?? 0);
  const activePrice = Number(
    selectedSizeOption?.discountPrice > 0
      ? selectedSizeOption.discountPrice
      : selectedSizeOption?.price > 0
        ? selectedSizeOption.price
        : selectedPurchaseOption?.discountPrice > 0
          ? selectedPurchaseOption.discountPrice
          : selectedPurchaseOption?.price ?? product.price ?? 0,
  );

  const productInfo = [
    { label: "Gender", value: product.gender || "unisex", icon: FiHeart },
    { label: "Category", value: product.category || "Fragrance", icon: FiLayers },
    { label: "Stock status", value: availableStock > 0 ? `${availableStock} in stock` : "Out of stock", icon: FiPackage },
    { label: "Longevity", value: deriveLongevity(product), icon: FiClock },
    { label: "Projection", value: deriveProjection(product), icon: FiVolume2 },
  ];
  const ingredients = deriveIngredients(product);
  const inspiredReference = getInspiredReference(product);
  const notesByStage = groupNotesByStage(product.notes || []);
  const recentlyViewed = products.filter((item) => recentlyViewedSlugs.includes(item.slug)).sort(
    (first, second) => recentlyViewedSlugs.indexOf(first.slug) - recentlyViewedSlugs.indexOf(second.slug),
  ).slice(0, 3);
  const seoDescription = createPageDescription(product.seoDescription || product.shortDescription || product.description);
  const productSchema = buildProductJsonLd(
    product,
    activePrice,
    availableStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
  );

  const handleShare = async () => {
    const sharePayload = {
      title: product.name,
      text: product.shortDescription || product.description,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(sharePayload);
        return;
      }

      await navigator.clipboard.writeText(window.location.href);
      toast.success("Product link copied");
    } catch (_error) {
      toast.error("Unable to share product");
    }
  };

  return (
    <section className="page-shell py-10 sm:py-12">
      <Seo
        title={product.seoTitle || product.name}
        description={seoDescription}
        image={product.image}
        canonicalPath={`/perfume/${product.slug}`}
        type="product"
        jsonLd={productSchema}
      />
      <div className="mx-auto max-w-[1380px]">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,0.95fr)_minmax(420px,0.8fr)]">
        <div className="space-y-4 xl:sticky xl:top-32 xl:self-start">
          <div className="glass-panel overflow-hidden rounded-[30px]">
            <div className="group relative cursor-zoom-in overflow-hidden" data-zoom>
              <img
                src={activeImage}
                alt={product.name}
                className="h-[520px] w-full object-cover transition duration-300 sm:h-[620px]"
                fetchPriority="high"
                decoding="async"
                style={zoomStyle}
                onMouseMove={(event) => {
                  const bounds = event.currentTarget.getBoundingClientRect();
                  const x = ((event.clientX - bounds.left) / bounds.width) * 100;
                  const y = ((event.clientY - bounds.top) / bounds.height) * 100;
                  setZoomStyle({ transformOrigin: `${x}% ${y}%`, transform: "scale(1.32)" });
                }}
                onMouseLeave={() => setZoomStyle({ transformOrigin: "50% 50%", transform: "scale(1)" })}
              />
              <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-white/70">
                Zoom
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {product.gallery.map((image) => (
              <button
                key={image}
                type="button"
                onClick={() => setActiveImage(image)}
                className={`overflow-hidden rounded-[18px] border transition ${activeImage === image ? "border-[#c6a15b]" : "border-white/10 hover:border-white/25"}`}
              >
                <img src={image} alt={product.name} className="h-24 w-full object-cover sm:h-28" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <p className="eyebrow">{product.category}</p>
          {linkedCounterpart ? (
            <div className="mt-4 rounded-[24px] border border-white/10 bg-white/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Choose Perfume Type</p>
                <div className="flex flex-wrap gap-3">
                  {variantOptions.map((item) =>
                    item ? (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => navigate(`/perfume/${item.slug}`)}
                        className={`rounded-full border px-4 py-2.5 text-sm transition ${
                          item._id === product._id
                            ? "border-[#c6a15b] bg-[#c6a15b]/14 text-[#f0d7a1]"
                            : "border-white/10 bg-white/5 text-white/72 hover:border-white/20"
                        }`}
                      >
                        {item.productType === "inspired" ? "Inspired" : "Original"}
                      </button>
                    ) : null,
                  )}
                </div>
              </div>
            </div>
          ) : null}
          {inspiredReference ? (
            <div className="mt-4 inline-flex rounded-full border border-[#c79d63]/30 bg-[#c79d63]/10 px-4 py-2 text-[10px] uppercase tracking-[0.28em] text-[#f0d7a1]">
              Inspired By {inspiredReference}
            </div>
          ) : null}
          <h1 className="mt-4 font-display text-[2.8rem] leading-[0.92] text-[#fff8ef] sm:text-[3.4rem] xl:text-[4.1rem]">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/58">
            <span className="inline-flex items-center gap-2"><FiStar className="text-[#f0d7a1]" /> {product.rating} rating</span>
            <span>{product.reviewsCount} reviews</span>
            <span>{product.brand}</span>
          </div>
          {renderDescriptionBlock(product.description)}
          <div className="mt-6 flex flex-wrap items-end gap-x-5 gap-y-2">
            <p className="text-3xl font-semibold text-[#f0d7a1] sm:text-4xl">{formatPrice(activePrice)}</p>
            <p className="pb-1 text-sm uppercase tracking-[0.26em] text-white/50">{selectedPurchaseOption?.label || "Original"}</p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {productInfo.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-[20px] border border-white/10 bg-white/5 px-4 py-3">
                  <div className="flex items-center gap-3 text-[#c6a15b]">
                    <Icon size={15} />
                    <p className="text-[10px] uppercase tracking-[0.24em]">{item.label}</p>
                  </div>
                  <p className="mt-2 text-sm text-white/76">{item.value}</p>
                </div>
              );
            })}
          </div>

          {product.purchaseOptions?.length > 1 ? (
            <div className="mt-6 rounded-[24px] border border-white/10 bg-white/5 p-5">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Choose Version</p>
                <p className="text-sm text-white/55">{selectedPurchaseOption?.label}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {product.purchaseOptions.map((option) => (
                  <button
                    key={option.type}
                    type="button"
                    onClick={() => {
                      setSelectedPurchaseType(option.type);
                      setSelectedSize(option.sizeOptions?.[0]?.label || "");
                    }}
                    className={`rounded-full border px-4 py-2.5 text-sm transition ${
                      selectedPurchaseType === option.type
                        ? "border-[#c6a15b] bg-[#c6a15b]/14 text-[#f0d7a1]"
                        : "border-white/10 bg-white/5 text-white/72 hover:border-white/20"
                    }`}
                  >
                    {option.label} • {formatPrice(option.price)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {activeSizeOptions.length ? (
            <div className="mt-5 rounded-[24px] border border-white/10 bg-white/5 p-5">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Available Sizes</p>
                <p className="text-sm text-white/55">{availableStock} in stock</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {activeSizeOptions.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedSize(item.label)}
                    className={`rounded-full border px-4 py-2.5 text-sm transition ${
                      selectedSize === item.label
                        ? "border-[#c6a15b] bg-[#c6a15b]/14 text-[#f0d7a1]"
                        : "border-white/10 bg-white/5 text-white/72 hover:border-white/20"
                    }`}
                  >
                    {item.label} • {formatPrice(item.discountPrice > 0 ? item.discountPrice : item.price || activePrice)} • {item.stock}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-white/10 bg-white/5">
              <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3">
                -
              </button>
              <span className="px-3 text-sm">{quantity}</span>
              <button type="button" onClick={() => setQuantity(quantity + 1)} className="px-4 py-3">
                +
              </button>
            </div>
            <button
              type="button"
              className="gold-button"
              onClick={() => {
                if (!isAuthenticated) {
                  navigate("/auth", { state: { from: location.pathname } });
                  return;
                }
                addToCart(product, quantity, selectedSize, selectedPurchaseType);
                toast.success("Added to cart");
              }}
              disabled={availableStock <= 0}
            >
              {availableStock <= 0 ? "Out of Stock" : "Add to Cart"}
            </button>
            <button
              type="button"
              className="ghost-button"
              onClick={async () => {
                if (!isAuthenticated) {
                  navigate("/auth", { state: { from: location.pathname } });
                  return;
                }
                const isWishlisted = wishlist.includes(product._id);
                await toggleWishlist(product._id);
                toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
              }}
            >
              {wishlist.includes(product._id) ? "Wishlisted" : "Add to Wishlist"}
            </button>
            <button type="button" className="ghost-button" onClick={handleShare}>
              <FiShare2 size={16} />
              <span className="ml-2">Share Product</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className="rounded-[28px] border border-white/10 bg-white/5 p-6">
          <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Fragrance Notes</p>
          <div className="mt-5 space-y-6">
            {[
              { label: "Top Notes", items: notesByStage.top },
              { label: "Middle Notes", items: notesByStage.middle },
              { label: "Base Notes", items: notesByStage.base },
            ].map((group) => (
              <div key={group.label}>
                <p className="mb-3 text-[10px] uppercase tracking-[0.24em] text-white/45">{group.label}</p>
                <div className="space-y-4">
                  {group.items.map((note) => (
                    <div key={`${group.label}-${note.label}`}>
                      <div className="mb-2 flex justify-between text-sm text-white/65">
                        <span>{note.label}</span>
                        <span>{note.strength}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#5a4116] to-[#f0d7a1]"
                          style={{ width: `${note.strength}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {!group.items.length ? <p className="text-sm text-white/40">Not specified</p> : null}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-white/5 p-6">
          <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Product Information</p>
          {hasHtmlContent(product.description) ? (
            <div className="mt-4 text-sm leading-7 text-white/68" dangerouslySetInnerHTML={{ __html: product.description }} />
          ) : (
            <p className="mt-4 text-sm leading-7 text-white/68">{product.description}</p>
          )}
          <p className="mt-6 text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Ingredients</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {ingredients.map((ingredient) => (
              <span key={ingredient} className="rounded-full border border-white/10 px-3 py-2 text-xs uppercase tracking-[0.18em] text-white/68">
                {ingredient}
              </span>
            ))}
          </div>
        </div>
      </div>

      {inspiredReference ? (
        <div className="mt-6 rounded-[28px] border border-[#c79d63]/18 bg-[linear-gradient(180deg,rgba(199,157,99,0.08),rgba(255,255,255,0.03))] p-6">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Inspired Perfume Feature</p>
              <h2 className="mt-3 font-display text-3xl text-[#fff7eb]">A refined alternative to {inspiredReference}</h2>
              <div className="mt-5 space-y-4 text-sm leading-7 text-white/68">
                <p>
                  This perfume is presented as <span className="text-[#f0d7a1]">Inspired By {inspiredReference}</span>, designed to echo a similar fragrance profile while offering a more accessible price point.
                </p>
                <p>
                  It focuses on a familiar mood, note direction, and wearing experience rather than replicating the original bottle, brand presentation, or trademark identity.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[22px] border border-white/10 bg-black/15 p-4">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#c6a15b]">Similar Fragrance Profile</p>
                <p className="mt-3 text-sm text-white/72">Built to capture the same style, mood, and scent family with a comparable olfactive direction.</p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-black/15 p-4">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#c6a15b]">Affordable Alternative Pricing</p>
                <p className="mt-3 text-sm text-white/72">Positioned as a more accessible option for customers who want the experience at a lower price.</p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-black/15 p-4 sm:col-span-2">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#c6a15b]">Notes Comparison</p>
                <p className="mt-3 text-sm text-white/72">
                  Shared note direction: {(product.notes || []).map((note) => note.label).filter(Boolean).join(", ") || "signature accords"}.
                </p>
              </div>
              <div className="rounded-[22px] border border-[#c79d63]/20 bg-[#c79d63]/8 p-4 sm:col-span-2">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#f0d7a1]">Legal Requirement</p>
                <ul className="mt-3 space-y-2 text-sm text-white/72">
                  <li>Mentions use the wording `Inspired By` to avoid suggesting an original branded product.</li>
                  <li>Packaging, logos, and visual branding should remain distinct and should not copy the original brand presentation.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-14">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="eyebrow">Customer Reviews</p>
            <h2 className="font-display text-4xl">What clients are saying</h2>
          </div>
        </div>
        <ReviewComposer
          productId={product._id}
          isAuthenticated={isAuthenticated}
          onRequireAuth={() => navigate("/auth", { state: { from: location.pathname } })}
          onSubmitted={onReloadReviews}
        />
        <div className="mt-6">
        {reviews.length ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {reviews.map((review) => (
              <article
                key={review._id}
                className="relative overflow-hidden rounded-[30px] border border-[#ad8451]/14 bg-[linear-gradient(135deg,rgba(25,18,12,0.96),rgba(10,8,6,0.98))] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.26)]"
              >
                <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(173,132,81,0.18),transparent_68%)] blur-2xl" />
                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#c6a15b]/24 bg-[#c6a15b]/10 font-display text-xl uppercase text-[#f0d7a1]">
                      {(review.user?.name || "V").trim().charAt(0)}
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.28em] text-[#c6a15b]">{review.user?.name || "Verified Client"}</p>
                      <p className="mt-2 text-sm text-white/48">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-right">
                    <div className="flex items-center gap-1 text-[#f0d7a1]">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <FiStar
                          key={`${review._id}-star-${index}`}
                          size={13}
                          className={index < Number(review.rating || 0) ? "text-[#f0d7a1]" : "text-white/18"}
                          fill={index < Number(review.rating || 0) ? "currentColor" : "none"}
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.24em] text-white/42">{review.rating}/5 rating</p>
                  </div>
                </div>
                <div className="relative mt-6 border-l border-[#c6a15b]/24 pl-5">
                  <span className="absolute left-0 top-0 -translate-x-1/2 text-5xl leading-none text-[#c6a15b]/24">"</span>
                  <p className="text-base leading-8 text-white/74">{review.comment}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <StatusView title="No reviews yet" copy="This fragrance has not received customer reviews yet." />
        )}
        </div>
      </div>

      <div className="mt-14">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="eyebrow">Similar Products</p>
            <h2 className="font-display text-4xl">Continue your collection</h2>
          </div>
          <Link to="/shop" className="ghost-button">
            View All
          </Link>
        </div>
        <div className="grid max-w-[980px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {relatedProducts.map((item) => (
            <DiscoveryCard key={item._id} item={item} />
          ))}
        </div>
      </div>

      <RecentlyViewedSection items={recentlyViewed} />
      </div>
    </section>
  );
}
