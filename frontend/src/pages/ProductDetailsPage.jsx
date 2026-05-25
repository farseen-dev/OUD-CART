import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowUpRight, FiClock, FiHeart, FiLayers, FiPackage, FiShare2, FiShoppingBag, FiStar, FiVolume2 } from "react-icons/fi";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { Seo, buildProductJsonLd } from "../components/common/Seo";
import { AuthPromptModal } from "../components/common/AuthPromptModal";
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

function buildEditorialMood(product, inspiredReference) {
  if (inspiredReference) {
    return `An accessible olfactory echo of ${inspiredReference}, tuned for daily drama and a smoother landing on the skin.`;
  }

  if (product.collectionName) {
    return `${product.collectionName} distilled into a richer wearing ritual with more depth, polish, and room presence.`;
  }

  return "A polished signature scent shaped to feel cinematic up close and memorable long after the first spray.";
}

function DiscoveryCard({ item }) {
  const cardPrice = getCardPrice(item);

  return (
    <Link
      to={`/perfume/${item.slug}`}
      className="group relative block overflow-hidden rounded-[30px] border border-[#ad8451]/14 bg-[radial-gradient(circle_at_top,rgba(190,145,83,0.12),transparent_26%),linear-gradient(180deg,rgba(20,15,11,0.98),rgba(8,7,6,0.98))] shadow-[0_24px_70px_rgba(0,0,0,0.24)] transition duration-500 hover:-translate-y-1.5 hover:border-[#c79d63]/34 hover:shadow-[0_28px_90px_rgba(173,132,81,0.12)]"
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
        <div className="absolute inset-x-[18%] top-0 h-24 rounded-full bg-[#c79d63]/18 blur-3xl" />
      </div>
      <div className="relative aspect-square overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,7,6,0.02)_0%,rgba(8,7,6,0.12)_40%,rgba(8,7,6,0.82)_100%)]" />
        <div className="absolute left-4 top-4 inline-flex rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-[9px] uppercase tracking-[0.28em] text-[#f0d7a1] backdrop-blur-md">
          {item.productType === "inspired" ? "Inspired" : "Original"}
        </div>
        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="rounded-[22px] border border-white/10 bg-[rgba(10,8,6,0.58)] p-4 backdrop-blur-md">
            <p className="text-[9px] uppercase tracking-[0.24em] text-white/40">{item.brand || "Noir Oudh"}</p>
            <h3 className="mt-3 font-display text-[1.55rem] leading-[0.95] text-[#fff7eb]">{item.name}</h3>
            <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/10 pt-3">
              <p className="text-[9px] uppercase tracking-[0.2em] text-white/38">{item.brand || "Noir Oudh"}</p>
              <div className="inline-flex items-center gap-2">
                <p className="text-lg text-[#f0d7a1]">{formatPrice(cardPrice)}</p>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#f0d7a1] transition duration-300 group-hover:border-[#c79d63]/35 group-hover:bg-[#c79d63]/10">
                  <FiArrowUpRight size={14} />
                </span>
              </div>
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
    <div className="mt-20 rounded-[34px] border border-[#ad8451]/14 bg-[radial-gradient(circle_at_top_left,rgba(190,145,83,0.1),transparent_24%),linear-gradient(180deg,rgba(16,12,9,0.94),rgba(8,7,6,0.98))] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.22)] sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Recently Viewed</p>
          <h2 className="font-display text-4xl text-[#fff8ef]">Return to what caught your eye</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/58">
            Keep the shortlist moving with fragrances you already paused on.
          </p>
        </div>
        <Link to="/shop" className="ghost-button">
          Browse More
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
          <p className="text-xs text-white/45">{form.comment.length}/600 characters</p>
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
  const [guestPrompt, setGuestPrompt] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const galleryImages = product.gallery?.length ? product.gallery : [product.image].filter(Boolean);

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
    { label: "Brand", value: product.brand || "Noir Oudh", icon: FiHeart },
    { label: "Category", value: product.category || "Fragrance", icon: FiLayers },
    { label: "Stock Status", value: availableStock > 0 ? `${availableStock} in stock` : "Out of stock", icon: FiPackage },
    { label: "Longevity", value: deriveLongevity(product), icon: FiClock },
    { label: "Projection", value: deriveProjection(product), icon: FiVolume2 },
  ];
  const ingredients = deriveIngredients(product);
  const inspiredReference = getInspiredReference(product);
  const notesByStage = groupNotesByStage(product.notes || []);
  const scentHighlights = (product.notes || []).map((note) => note.label).filter(Boolean).slice(0, 4);
  const recentlyViewed = products
    .filter((item) => recentlyViewedSlugs.includes(item.slug))
    .sort((first, second) => recentlyViewedSlugs.indexOf(first.slug) - recentlyViewedSlugs.indexOf(second.slug))
    .slice(0, 3);
  const seoDescription = createPageDescription(product.seoDescription || product.shortDescription || product.description);
  const productSchema = buildProductJsonLd(
    product,
    activePrice,
    availableStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
  );
  const reviewCount = reviews.length;
  const averageRating = reviewCount
    ? (reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviewCount).toFixed(1)
    : "0.0";
  const reviewBreakdown = [5, 4, 3, 2, 1].map((value) => {
    const count = reviews.filter((review) => Number(review.rating || 0) === value).length;
    const percent = reviewCount ? Math.round((count / reviewCount) * 100) : 0;
    return { value, percent };
  });
  const overviewFamilyLabel =
    inspiredReference
      ? "Woody, Oud"
      : product.collectionName || product.category || "Woody, Oud";
  const editorialMood = buildEditorialMood(product, inspiredReference);
  const collectionItems = [...relatedProducts, ...recentlyViewed]
    .filter((item, index, array) => array.findIndex((entry) => entry._id === item._id) === index)
    .slice(0, 2);
  const recommendationItems = [...relatedProducts, ...recentlyViewed]
    .filter((item, index, array) => array.findIndex((entry) => entry._id === item._id) === index)
    .slice(0, 4);
  const tabItems = [
    { id: "overview", label: "Overview" },
    { id: "notes", label: "Fragrance Notes" },
    { id: "ingredients", label: "Ingredients" },
    { id: "reviews", label: "Reviews" },
  ];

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
    <section className="relative overflow-hidden py-10 sm:py-12">
      <Seo
        title={product.seoTitle || product.name}
        description={seoDescription}
        image={product.image}
        canonicalPath={`/perfume/${product.slug}`}
        type="product"
        jsonLd={productSchema}
      />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_10%,rgba(205,156,91,0.14),transparent_22%),radial-gradient(circle_at_82%_14%,rgba(132,84,34,0.18),transparent_22%),linear-gradient(180deg,#050403_0%,#090705_52%,#040302_100%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.05]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)", backgroundSize: "120px 120px" }} />

      <div className="page-shell relative">
        <div className="mx-auto max-w-[1380px]">
          <section className="overflow-hidden rounded-[34px] border border-[#ad8451]/14 bg-[linear-gradient(180deg,rgba(18,14,11,0.96),rgba(9,8,6,0.98))] shadow-[0_28px_90px_rgba(0,0,0,0.3)]">
          <div className="grid xl:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]">
            <div className="border-b border-white/8 p-5 xl:border-b-0 xl:border-r xl:p-6">
              <div className="mt-1 grid gap-4 lg:grid-cols-[82px_minmax(0,1fr)]">
                <div className="order-2 flex gap-3 overflow-x-auto lg:order-1 lg:flex-col lg:overflow-visible">
                  {galleryImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(image)}
                      className={`group min-w-[76px] overflow-hidden rounded-[20px] border bg-black/20 transition ${
                        activeImage === image ? "border-[#c6a15b] shadow-[0_10px_28px_rgba(198,161,91,0.2)]" : "border-white/10 hover:border-white/25"
                      }`}
                    >
                      <img src={image} alt={`${product.name} view ${index + 1}`} className="h-24 w-[76px] object-cover transition duration-500 group-hover:scale-[1.04] lg:h-[118px]" loading="lazy" decoding="async" />
                    </button>
                  ))}
                </div>

                <div className="order-1 rounded-[28px] border border-white/8 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),rgba(255,255,255,0.01)_55%,rgba(0,0,0,0.1))] p-4 lg:order-2">
                  <div className="group relative cursor-zoom-in overflow-hidden rounded-[24px]" data-zoom>
                    <img
                      src={activeImage}
                      alt={product.name}
                      className="h-[420px] w-full object-cover transition duration-300 sm:h-[560px] xl:h-[720px]"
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
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.03),transparent_35%,rgba(0,0,0,0.28)_100%)]" />
                    <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-white/70">
                      Zoom
                    </div>
                    <div className="pointer-events-none absolute bottom-4 left-4 rounded-[22px] border border-white/10 bg-[rgba(8,7,6,0.58)] px-4 py-3 backdrop-blur-md">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-[#dabc83]">Fragrance Focus</p>
                      <p className="mt-2 max-w-[220px] text-sm leading-6 text-white/72">
                        {scentHighlights.join(", ") || "Layered woods, warm resins, and a polished trail."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="rounded-[30px] border border-white/8 bg-[radial-gradient(circle_at_top,rgba(199,157,99,0.08),transparent_26%),linear-gradient(180deg,rgba(24,19,15,0.98),rgba(13,10,8,0.98))] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-full border border-[#ad8451]/24 bg-black/20 px-4 py-2 text-[10px] uppercase tracking-[0.34em] text-[#dabc83]">
                    {product.category}
                  </div>
                  {linkedCounterpart ? (
                    <div className="flex flex-wrap gap-2">
                      {variantOptions.map((item) =>
                        item ? (
                          <button
                            key={item._id}
                            type="button"
                            onClick={() => navigate(`/perfume/${item.slug}`)}
                            className={`rounded-full border px-4 py-2 text-xs transition ${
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
                  ) : null}
                </div>

                <p className="mt-5 text-[11px] uppercase tracking-[0.32em] text-[#c79d63]">
                  {inspiredReference ? `Inspired By ${inspiredReference}` : product.brand}
                </p>

                <h1 className="mt-3 font-display text-[2.7rem] leading-[0.92] text-[#fff8ef] sm:text-[3.2rem]">{product.name}</h1>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/58">
                  <span className="inline-flex items-center gap-2">
                    <FiStar className="text-[#f0d7a1]" />
                    {product.rating} rating
                  </span>
                  <span>({product.reviewsCount} reviews)</span>
                  <span>{product.brand}</span>
                </div>

                <div className="mt-5 max-w-3xl text-sm leading-8 text-white/64">
                  <p>{editorialMood}</p>
                </div>

                <div className="mt-7 rounded-[26px] border border-[#c79d63]/16 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.015))] p-5">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.3em] text-white/42">Current selection</p>
                      <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-2">
                        <p className="text-4xl font-semibold text-[#f0d7a1]">{formatPrice(activePrice)}</p>
                        <p className="pb-1 text-sm uppercase tracking-[0.3em] text-white/46">{selectedPurchaseOption?.label || "Original"}</p>
                      </div>
                    </div>
                    <div className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-white/60">
                      {availableStock > 0 ? `${availableStock} ready to ship` : "Currently unavailable"}
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {productInfo.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="rounded-[22px] border border-white/8 bg-[rgba(255,255,255,0.03)] px-4 py-4 transition duration-300 hover:border-[#c79d63]/22 hover:bg-[rgba(255,255,255,0.05)]">
                        <div className="flex items-center gap-2 text-[#dabc83]">
                          <Icon size={14} />
                          <p className="text-[10px] uppercase tracking-[0.24em]">{item.label}</p>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-white/82">{item.value}</p>
                      </div>
                    );
                  })}
                </div>

                {product.purchaseOptions?.length > 1 ? (
                  <div className="mt-6 rounded-[22px] border border-white/8 bg-black/15 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-[11px] uppercase tracking-[0.32em] text-[#c6a15b]">Choose Perfume Type</p>
                      <p className="text-xs text-white/45">{selectedPurchaseOption?.label}</p>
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
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {activeSizeOptions.length ? (
                  <div className="mt-5 rounded-[22px] border border-white/8 bg-black/15 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-[11px] uppercase tracking-[0.32em] text-[#c6a15b]">Available Sizes</p>
                      <p className="text-xs text-white/45">{availableStock} in stock</p>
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
                          {item.label} - {formatPrice(item.discountPrice > 0 ? item.discountPrice : item.price || activePrice)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="mt-6 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-[132px_minmax(0,1fr)]">
                    <div className="inline-flex h-[58px] items-center rounded-full border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="flex-1 px-4 py-3 text-sm text-white/72 transition hover:text-white"
                      >
                      -
                      </button>
                      <span className="min-w-10 text-center text-base font-medium text-[#fff7eb]">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(quantity + 1)}
                        className="flex-1 px-4 py-3 text-sm text-white/72 transition hover:text-white"
                      >
                      +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="inline-flex h-[58px] items-center justify-center border border-[#ad8451] bg-[linear-gradient(180deg,rgba(173,132,81,0.22),rgba(173,132,81,0.12))] px-6 text-[11px] uppercase tracking-[0.32em] text-[#f4d9a0] shadow-[0_10px_30px_rgba(173,132,81,0.12)] transition duration-300 hover:-translate-y-0.5 hover:border-[#d8b57a] hover:bg-[linear-gradient(180deg,rgba(199,157,99,0.28),rgba(173,132,81,0.16))] hover:shadow-[0_16px_40px_rgba(173,132,81,0.22)] disabled:cursor-not-allowed disabled:opacity-50"
                      onClick={() => {
                        if (!isAuthenticated) {
                          setGuestPrompt("cart");
                          return;
                        }
                        addToCart(product, quantity, selectedSize, selectedPurchaseType);
                        toast.success("Added to cart");
                      }}
                      disabled={availableStock <= 0}
                    >
                      {availableStock <= 0 ? "Out of Stock" : "Add to Cart"}
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      className="inline-flex h-[54px] items-center justify-center gap-2 rounded-[20px] border border-white/10 bg-[rgba(255,255,255,0.02)] px-5 text-[11px] uppercase tracking-[0.3em] text-[#fff1d2] transition duration-300 hover:-translate-y-0.5 hover:border-[#c79d63]/40 hover:bg-[rgba(199,157,99,0.08)] hover:shadow-[0_14px_32px_rgba(173,132,81,0.12)]"
                      onClick={async () => {
                        if (!isAuthenticated) {
                          setGuestPrompt("wishlist");
                          return;
                        }
                        const isWishlisted = wishlist.includes(product._id);
                        await toggleWishlist(product._id);
                        toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
                      }}
                    >
                      <FiHeart size={15} />
                      <span>Add to Wishlist</span>
                    </button>

                    <button
                      type="button"
                      className="inline-flex h-[54px] items-center justify-center gap-2 rounded-[20px] border border-white/10 bg-[rgba(255,255,255,0.02)] px-5 text-[11px] uppercase tracking-[0.3em] text-[#fff1d2] transition duration-300 hover:-translate-y-0.5 hover:border-[#c79d63]/40 hover:bg-[rgba(199,157,99,0.08)] hover:shadow-[0_14px_32px_rgba(173,132,81,0.12)]"
                      onClick={handleShare}
                    >
                      <FiShare2 size={15} />
                      <span>Share Product</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8 rounded-[30px] border border-white/8 bg-[linear-gradient(180deg,rgba(15,12,9,0.8),rgba(9,8,6,0.88))] p-3 backdrop-blur-xl">
          <div className="flex flex-wrap gap-3">
          {tabItems.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-3 text-[11px] uppercase tracking-[0.28em] transition ${
                activeTab === tab.id
                  ? "border border-[#c6a15b]/30 bg-[#c6a15b]/12 text-[#f0d7a1] shadow-[0_10px_24px_rgba(173,132,81,0.08)]"
                  : "border border-transparent text-white/56 hover:border-white/10 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
          </div>
        </div>

        {activeTab === "overview" ? (
          <div id="product-overview" className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="rounded-[30px] border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(190,145,83,0.08),transparent_24%),linear-gradient(180deg,rgba(18,14,11,0.92),rgba(12,10,8,0.97))] p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">About The Fragrance</p>
              <h2 className="mt-4 font-display text-[2.3rem] leading-[0.95] text-[#fff8ef] sm:text-[3rem]">
                A scent designed to leave shape, not noise
              </h2>
              <div className="mt-5 text-sm leading-8 text-white/72">
                {hasHtmlContent(product.description) ? (
                  <div dangerouslySetInnerHTML={{ __html: product.description }} />
                ) : (
                  <p>{product.description}</p>
                )}
              </div>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-[18px] border border-white/8 bg-white/5 px-4 py-3">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#dabc83]">Olfactory Family</p>
                  <p className="mt-2 text-sm text-white/80">{overviewFamilyLabel}</p>
                </div>
                <div className="rounded-[18px] border border-white/8 bg-white/5 px-4 py-3">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#dabc83]">Gender</p>
                  <p className="mt-2 text-sm capitalize text-white/80">{product.gender || "Unisex"}</p>
                </div>
                <div className="rounded-[18px] border border-white/8 bg-white/5 px-4 py-3">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#dabc83]">Occasion</p>
                  <p className="mt-2 text-sm text-white/80">Evening wear, intimate gatherings</p>
                </div>
                <div className="rounded-[18px] border border-white/8 bg-white/5 px-4 py-3">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#dabc83]">Best For</p>
                  <p className="mt-2 text-sm text-white/80">Special occasions</p>
                </div>
              </div>
            </div>

            {inspiredReference ? (
              <div className="rounded-[30px] border border-[#c79d63]/18 bg-[radial-gradient(circle_at_top,rgba(199,157,99,0.12),transparent_28%),linear-gradient(180deg,rgba(199,157,99,0.08),rgba(255,255,255,0.03))] p-6 sm:p-8">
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
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[22px] border border-white/10 bg-black/15 p-4">
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#c6a15b]">Similar Fragrance Profile</p>
                    <p className="mt-3 text-sm text-white/72">Built to capture the same style, mood, and scent family with a comparable olfactive direction.</p>
                  </div>
                  <div className="rounded-[22px] border border-white/10 bg-black/15 p-4">
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#c6a15b]">Affordable Alternative Pricing</p>
                    <p className="mt-3 text-sm text-white/72">Positioned as a more accessible option for customers who want the experience at a lower price.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-[30px] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05),transparent_22%),linear-gradient(180deg,rgba(18,14,11,0.92),rgba(12,10,8,0.97))] p-6 sm:p-8">
                <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Fragrance Character</p>
                <h2 className="mt-3 font-display text-3xl text-[#fff7eb]">Built for the long finish</h2>
                <div className="mt-5 space-y-4 text-sm leading-7 text-white/68">
                  <p>
                    Crafted for a cinematic oud experience, this composition opens with a polished luxury tone and settles into a rich, enveloping trail.
                  </p>
                  <p>
                    The profile balances depth, warmth, and projection while keeping the overall feel refined and editorial rather than overwhelming.
                  </p>
                </div>
                <div className="mt-6 rounded-[24px] border border-white/10 bg-black/15 p-5">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#c6a15b]">Wear Ritual</p>
                  <div className="mt-4 space-y-4 text-sm text-white/68">
                    <p>Opening: polished brightness with immediate texture.</p>
                    <p>Heart: a smoother, fuller body that settles close before it radiates.</p>
                    <p>Dry down: warm depth that reads confident without becoming heavy.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {activeTab === "notes" ? (
          <div id="product-notes" className="mt-6 rounded-[30px] border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(190,145,83,0.08),transparent_24%),linear-gradient(180deg,rgba(18,14,11,0.92),rgba(12,10,8,0.97))] p-6 sm:p-8">
            <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Fragrance Notes</p>
            <h2 className="mt-4 font-display text-[2.4rem] text-[#fff8ef]">The scent unfolds in three movements</h2>
            <div className="mt-6 grid gap-6 xl:grid-cols-3">
              {[
                { label: "Top Notes", items: notesByStage.top },
                { label: "Middle Notes", items: notesByStage.middle },
                { label: "Base Notes", items: notesByStage.base },
              ].map((group) => (
                <div key={group.label} className="rounded-[24px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-5">
                  <p className="text-[10px] uppercase tracking-[0.26em] text-white/42">{group.label}</p>
                  <p className="mt-3 text-sm leading-7 text-white/58">
                    {group.label === "Top Notes" ? "First impression" : group.label === "Middle Notes" ? "Core personality" : "The lingering trail"}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {group.items.length ? group.items.map((note) => (
                      <span key={`${group.label}-${note.label}`} className="rounded-full border border-white/10 bg-black/20 px-3 py-2 text-[11px] uppercase tracking-[0.18em] text-white/74">
                        {note.label}
                      </span>
                    )) : (
                      <span className="rounded-full border border-white/10 bg-black/20 px-3 py-2 text-[11px] uppercase tracking-[0.18em] text-white/50">
                        Not specified
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === "ingredients" ? (
          <div id="product-ingredients" className="mt-6 rounded-[30px] border border-white/10 bg-[radial-gradient(circle_at_top_right,rgba(190,145,83,0.08),transparent_22%),linear-gradient(180deg,rgba(18,14,11,0.92),rgba(12,10,8,0.97))] p-6 sm:p-8">
            <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Ingredients</p>
            <h2 className="mt-4 font-display text-[2.3rem] text-[#fff8ef]">Blend architecture</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-white/58">
              A quick glance at the fragrance structure and blend components used across this perfume.
            </p>
            <div className="mt-6 rounded-[24px] border border-white/10 bg-black/15 p-5">
              <div className="flex flex-wrap gap-3">
                {ingredients.map((ingredient) => (
                  <span key={ingredient} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.18em] text-white/72">
                    {ingredient}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "reviews" ? (
          <div id="product-reviews" className="mt-10 rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(18,14,11,0.94),rgba(11,9,7,0.98))] p-6 sm:p-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Reviews</p>
              <h2 className="font-display text-4xl">What clients are saying</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => document.getElementById("review-composer")?.scrollIntoView({ behavior: "smooth", block: "start" })} className="ghost-button">
                Write A Review
              </button>
              <div className="rounded-full border border-[#c6a15b]/26 px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-[#dcbc84]">
                Verified Buyers Only
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[300px_1fr]">
            <div className="rounded-[24px] border border-white/8 bg-black/18 p-6">
              <p className="font-display text-6xl text-[#fff8ef]">{averageRating}</p>
              <div className="mt-4 flex items-center gap-1 text-[#f0d7a1]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <FiStar
                    key={`average-star-${index}`}
                    size={15}
                    className={index < Math.round(Number(averageRating)) ? "text-[#f0d7a1]" : "text-white/18"}
                    fill={index < Math.round(Number(averageRating)) ? "currentColor" : "none"}
                  />
                ))}
              </div>
              <p className="mt-3 text-sm text-white/48">Based on {reviewCount} reviews</p>
              <div className="mt-6 space-y-3">
                {reviewBreakdown.map((item) => (
                  <div key={`breakdown-${item.value}`} className="grid grid-cols-[16px_minmax(0,1fr)_36px] items-center gap-3 text-xs text-white/56">
                    <span>{item.value}</span>
                    <div className="h-2 rounded-full bg-white/8">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#7c5620] to-[#f0d7a1]" style={{ width: `${item.percent}%` }} />
                    </div>
                    <span>{item.percent}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-white/8 bg-black/18 p-6">
              {reviews.length ? (
                <div className="grid gap-5 lg:grid-cols-2">
                  {reviews.map((review) => (
                    <article
                      key={review._id}
                      className="relative overflow-hidden rounded-[26px] border border-[#ad8451]/14 bg-[linear-gradient(135deg,rgba(25,18,12,0.96),rgba(10,8,6,0.98))] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.26)]"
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
                <div className="flex min-h-[220px] items-center justify-center rounded-[22px] border border-white/8 bg-black/12 text-center">
                  <div>
                    <p className="font-display text-5xl text-[#fff8ef]">No reviews yet</p>
                    <p className="mt-4 text-sm text-white/52">This fragrance has not received customer reviews yet.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div id="review-composer" className="mt-6">
            <ReviewComposer
              productId={product._id}
              isAuthenticated={isAuthenticated}
              onRequireAuth={() => navigate("/auth", { state: { from: location.pathname } })}
              onSubmitted={onReloadReviews}
            />
          </div>
          </div>
        ) : null}

        <div className="mt-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Continue Your Collection</p>
              <h2 className="font-display text-4xl text-[#fff8ef]">Continue your collection</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/58">
                Companion picks chosen by shared mood, category, and scent family.
              </p>
            </div>
            <Link to="/shop" className="ghost-button">
              View All
            </Link>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            {collectionItems.map((item) => (
              <article
                key={item._id}
                className="group overflow-hidden rounded-[28px] border border-[#ad8451]/14 bg-[radial-gradient(circle_at_center,rgba(120,84,36,0.1),transparent_45%),linear-gradient(180deg,rgba(18,14,11,0.98),rgba(10,8,6,0.98))] transition duration-500 hover:-translate-y-1 hover:border-[#c79d63]/34"
              >
                <div className="grid h-[280px] gap-0 grid-cols-[190px_minmax(0,1fr)] items-stretch sm:grid-cols-[230px_minmax(0,1fr)]">
                  <Link to={`/perfume/${item.slug}`} className="relative block h-[280px] overflow-hidden">
                    <img src={item.image} alt={item.name} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                    <div className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[9px] uppercase tracking-[0.22em] text-[#f0d7a1]">
                      {item.productType === "inspired" ? "Inspired" : "Original"}
                    </div>
                  </Link>
                  <div className="flex min-w-0 flex-col justify-between p-6 sm:p-8">
                    <div className="flex min-h-[150px] flex-col">
                      <p className="text-[10px] uppercase tracking-[0.38em] text-[#c6a15b]">{item.brand || "Noir Oudh"}</p>
                      <Link
                        to={`/perfume/${item.slug}`}
                        className="mt-4 block font-display text-[10px] leading-[1.03] text-[#fff8ef] transition group-hover:text-white sm:text-[1.9rem] xl:text-[30px]"
                      >
                        {item.name}
                      </Link>
                    </div>
                    <div className="mt-8 flex items-center justify-between gap-8">
                      <p className="text-[2rem] font-medium leading-none text-[#f0d7a1] sm:text-[2.2rem]">{formatPrice(getCardPrice(item))}</p>
                      <button
                        type="button"
                        aria-label={`Add ${item.name} to cart`}
                        className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#ad8451]/24 bg-[rgba(255,255,255,0.03)] text-[#f0d7a1] transition duration-300 hover:-translate-y-0.5 hover:border-[#d8b57a] hover:bg-[rgba(199,157,99,0.12)] hover:shadow-[0_14px_32px_rgba(173,132,81,0.16)]"
                        onClick={() => {
                          if (!isAuthenticated) {
                            setGuestPrompt("cart");
                            return;
                          }
                          addToCart(item, 1, item.sizeOptions?.[0]?.label || item.size || "", item.defaultPurchaseType || item.productType || "original");
                          toast.success("Added to cart");
                        }}
                      >
                        <FiShoppingBag size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow">You May Also Like</p>
              <h2 className="font-display text-4xl text-[#fff8ef]">You may also like</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/58">
                More bottles with a similar level of depth, warmth, and presence.
              </p>
            </div>
            <Link to="/shop" className="ghost-button">
              Browse More
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {recommendationItems.map((item) => (
              <DiscoveryCard key={`recommend-${item._id}`} item={item} />
            ))}
          </div>
        </div>

        <RecentlyViewedSection items={recentlyViewed} />
        <AuthPromptModal
          isOpen={Boolean(guestPrompt)}
          onClose={() => setGuestPrompt(null)}
          intent={guestPrompt || "cart"}
          from={location.pathname}
          title={guestPrompt === "wishlist" ? "Login to save this fragrance" : "Login to add this fragrance"}
          copy={
            guestPrompt === "wishlist"
              ? "Sign in to keep this perfume in your wishlist and come back to it whenever you want."
              : "Sign in to add this perfume to your bag and continue toward checkout."
          }
          secondaryLabel="Explore Shop"
        />
        </div>
      </div>
    </section>
  );
}
