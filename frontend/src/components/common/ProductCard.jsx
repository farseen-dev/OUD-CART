import { motion } from "framer-motion";
import { useState } from "react";
import { FiHeart, FiShoppingBag } from "react-icons/fi";
import { toast } from "react-hot-toast";
import { Link, useLocation } from "react-router";
import { AuthPromptModal } from "./AuthPromptModal";
import { useAuth } from "../../contexts/AuthContext";
import { useStore } from "../../contexts/StoreContext";
import { formatPrice } from "../../utils/format";

function getInspiredReference(product) {
  const match = String(product?.name || "").match(/inspired by\s+(.+)/i);
  return match ? match[1].trim() : "";
}

function getBadgeLabel(product) {
  if (product.badge) return product.badge;
  return product.productType === "inspired" ? "Inspired" : "Original";
}

export function ProductCard({ product, onQuickView, viewMode = "grid" }) {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [guestPrompt, setGuestPrompt] = useState(null);
  const isWishlisted = wishlist.includes(product._id);
  const inspiredReference = getInspiredReference(product);
  const defaultPurchaseOption =
    product.purchaseOptions?.find((option) => option.type === product.defaultPurchaseType)
    || product.purchaseOptions?.find((option) => option.type === "original")
    || product.purchaseOptions?.[0]
    || null;
  const defaultSizeOption =
    defaultPurchaseOption?.sizeOptions?.[0]
    || product.sizeOptions?.[0]
    || null;
  const displayPrice = defaultSizeOption?.discountPrice > 0
    ? defaultSizeOption.discountPrice
    : defaultSizeOption?.price > 0
      ? defaultSizeOption.price
      : defaultPurchaseOption?.discountPrice > 0
        ? defaultPurchaseOption.discountPrice
        : defaultPurchaseOption?.price ?? product.price;
  const badgeLabel = getBadgeLabel(product);
  const typeLabel = product.productType === "inspired" ? "Inspired" : "Original";
  const fragranceCategory = product.gender
    ? `${String(product.gender).replace(/^./, (char) => char.toUpperCase())}'s Fragrance`
    : product.category || "Signature Fragrance";
  const defaultSizeLabel = defaultSizeOption?.label || product.size || "";
  const purchaseType = product.defaultPurchaseType || defaultPurchaseOption?.type || product.productType || "original";
  const handleAddToCart = () => {
    if (!isAuthenticated) {
      setGuestPrompt("cart");
      return;
    }

    addToCart(product, 1, defaultSizeLabel, purchaseType);
    toast.success("Added to cart");
  };

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      setGuestPrompt("wishlist");
      return;
    }

    await toggleWishlist(product._id);
    toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  if (viewMode === "list") {
    return (
      <>
        <motion.article
          whileHover={{ y: -2 }}
          transition={{ duration: 0.22 }}
          className="group relative overflow-hidden rounded-[26px] border border-[#ad8451]/14 bg-[linear-gradient(180deg,rgba(20,15,11,0.98),rgba(8,7,6,0.98))] shadow-[0_18px_42px_rgba(0,0,0,0.18)] transition duration-300 hover:border-[#c79d63]/28 md:h-[260px]"
        >
          <Link to={`/perfume/${product.slug}`} aria-label={`View details for ${product.name}`} className="absolute inset-0 z-10" />

          <div className="grid gap-0 md:grid-cols-[220px_minmax(0,1fr)]">
            <div className="relative overflow-hidden border-b border-white/6 md:h-[260px] md:border-b-0 md:border-r md:border-white/6">
              <img
                src={product.image}
                alt={product.name}
                className="h-[220px] w-full object-cover transition duration-700 group-hover:scale-[1.03] md:h-full"
                loading="lazy"
                decoding="async"
              />
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,7,6,0.02),rgba(8,7,6,0.08)_55%,rgba(8,7,6,0.42)_100%)]" />
              <div className="absolute left-4 top-4 z-20 rounded-full border border-[#ad8451]/20 bg-[rgba(8,7,6,0.78)] px-3 py-1.5 text-[9px] uppercase tracking-[0.26em] text-[#f0d7a1]">
                {badgeLabel}
              </div>
            </div>

            <div className="relative z-20 flex min-w-0 flex-col p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-[0.32em] text-[#c6a15b]">{fragranceCategory}</p>
                  <h3 className="mt-3 max-w-[14ch] font-display text-[1.7rem] leading-[1.02] text-[#fff7eb] transition group-hover:text-white sm:text-[1.95rem]">
                    {product.name}
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.24em] text-white/38">
                    <span>{typeLabel}</span>
                    {defaultSizeLabel ? <span>{defaultSizeLabel}</span> : null}
                  </div>
                  {inspiredReference ? (
                    <p className="mt-4 text-xs text-[#c79d63]">Inspired by {inspiredReference}</p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={handleWishlistToggle}
                  className={`relative z-20 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition ${
                    isWishlisted
                      ? "border-[#f36b7f]/60 bg-[#3a1118] text-[#ff6b81]"
                      : "border-white/10 bg-white/5 text-white/78 hover:border-[#c79d63]/35 hover:text-[#f0d7a1]"
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <FiHeart size={16} fill={isWishlisted ? "currentColor" : "none"} />
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/8 pt-5">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.24em] text-white/34">Price</p>
                  <p className="mt-2 text-[1.9rem] font-medium leading-none text-[#f0d7a1]">{formatPrice(displayPrice)}</p>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="relative z-20 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#d8b57a] bg-[linear-gradient(135deg,#f2d39e,#c9974e)] px-5 text-sm font-medium text-[#1f160f] shadow-[0_10px_24px_rgba(173,132,81,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(173,132,81,0.34)]"
                  aria-label={`Add ${product.name} to cart`}
                >
                  <FiShoppingBag size={17} />
                  <span>Add to bag</span>
                </button>
              </div>
            </div>
          </div>
        </motion.article>
        <AuthPromptModal
          isOpen={Boolean(guestPrompt)}
          onClose={() => setGuestPrompt(null)}
          intent={guestPrompt || "cart"}
          from={location.pathname}
          title={guestPrompt === "wishlist" ? "Login to save your wishlist" : "Login to add this perfume"}
          copy={
            guestPrompt === "wishlist"
              ? "Sign in to save fragrances to your personal wishlist and revisit them whenever you like."
              : "Sign in to add this fragrance to your bag and continue with checkout later."
          }
          secondaryLabel="Explore Shop"
        />
      </>
    );
  }

  return (
    <>
      <motion.article
        whileHover={{ y: -4 }}
        transition={{ duration: 0.22 }}
        className="group relative flex h-full min-h-[420px] w-full flex-col overflow-hidden rounded-[28px] border border-[#ad8451]/16 bg-[linear-gradient(180deg,rgba(19,15,11,0.98),rgba(8,7,6,0.98))] shadow-[0_18px_50px_rgba(0,0,0,0.22)] transition duration-300 hover:border-[#c79d63]/34 hover:shadow-[0_24px_60px_rgba(173,132,81,0.08)]"
      >
        <Link to={`/perfume/${product.slug}`} aria-label={`View details for ${product.name}`} className="absolute inset-0 z-10" />

        <div className="relative overflow-hidden p-3 pb-0">
          <div className="relative overflow-hidden rounded-[22px] border border-white/8 bg-[#0d0b09]">
            <img
              src={product.image}
              alt={product.name}
              className="aspect-[4/4] w-full object-cover transition duration-700 group-hover:scale-[1.05]"
              loading="lazy"
              decoding="async"
            />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,7,6,0.02),rgba(8,7,6,0.16)_56%,rgba(8,7,6,0.76)_100%)]" />
            <div className="absolute left-4 top-4 z-20 rounded-full border border-[#ad8451]/20 bg-[rgba(8,7,6,0.78)] px-3 py-1.5 text-[9px] uppercase tracking-[0.28em] text-[#f0d7a1]">
              {badgeLabel}
            </div>
            <button
              type="button"
              onClick={handleWishlistToggle}
              className={`absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition ${
                isWishlisted
                  ? "border-[#f36b7f]/60 bg-[#3a1118]/90 text-[#ff6b81]"
                  : "border-white/10 bg-[rgba(8,7,6,0.56)] text-white/80 hover:border-[#c79d63]/35 hover:text-[#f0d7a1]"
              }`}
              aria-label="Toggle wishlist"
            >
              <FiHeart size={15} fill={isWishlisted ? "currentColor" : "none"} />
            </button>
          </div>
        </div>

        <div className="relative z-20 flex flex-1 flex-col px-5 pb-5 pt-5">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#d1b07a]">{fragranceCategory}</p>
            <h3 className="mt-3 line-clamp-2 min-h-[58px] font-display text-[1.18rem] leading-[1.02] text-[#fff7eb] transition group-hover:text-white">
              {product.name}
            </h3>
            <p className="mt-4 text-[10px] uppercase tracking-[0.24em] text-white/36">{typeLabel}</p>
          </div>

          <div className="mt-5 flex items-end justify-between gap-4 border-t border-white/8 pt-5">
            <div>
              <p className="text-[2rem] font-medium leading-none text-[#f0d7a1]">{formatPrice(displayPrice)}</p>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#d8b57a] bg-[linear-gradient(135deg,#f2d39e,#c9974e)] text-[#1f160f] shadow-[0_10px_24px_rgba(173,132,81,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(173,132,81,0.34)]"
              aria-label={`Add ${product.name} to cart`}
            >
              <FiShoppingBag size={17} />
            </button>
          </div>
        </div>
      </motion.article>
      <AuthPromptModal
        isOpen={Boolean(guestPrompt)}
        onClose={() => setGuestPrompt(null)}
        intent={guestPrompt || "cart"}
        from={location.pathname}
        title={guestPrompt === "wishlist" ? "Login to save your wishlist" : "Login to add this perfume"}
        copy={
          guestPrompt === "wishlist"
            ? "Sign in to save fragrances to your personal wishlist and revisit them whenever you like."
            : "Sign in to add this fragrance to your bag and continue with checkout later."
        }
        secondaryLabel="Explore Shop"
      />
    </>
  );
}
