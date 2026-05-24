import { motion } from "framer-motion";
import { FiArrowUpRight, FiEye, FiHeart, FiPlus } from "react-icons/fi";
import { toast } from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { useStore } from "../../contexts/StoreContext";
import { formatPrice } from "../../utils/format";

function getInspiredReference(product) {
  const match = String(product?.name || "").match(/inspired by\s+(.+)/i);
  return match ? match[1].trim() : "";
}

function stripHtml(value = "") {
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function ProductCard({ product, onQuickView }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { wishlist, toggleWishlist } = useStore();
  const isWishlisted = wishlist.includes(product._id);
  const inspiredReference = getInspiredReference(product);
  const defaultPurchaseOption =
    product.purchaseOptions?.find((option) => option.type === product.defaultPurchaseType) ||
    product.purchaseOptions?.find((option) => option.type === "original") ||
    product.purchaseOptions?.[0] ||
    null;
  const defaultSizeOption =
    defaultPurchaseOption?.sizeOptions?.[0] ||
    product.sizeOptions?.[0] ||
    null;
  const typeSummary = product.purchaseOptions?.map((option) => option.label).join(" / ") || "Original";
  const displayPrice = defaultSizeOption?.discountPrice > 0
    ? defaultSizeOption.discountPrice
    : defaultSizeOption?.price > 0
      ? defaultSizeOption.price
      : defaultPurchaseOption?.discountPrice > 0
        ? defaultPurchaseOption.discountPrice
        : defaultPurchaseOption?.price ?? product.price;
  const quickNotes = (product.notes || []).slice(0, 2).map((note) => note.label).filter(Boolean);
  const summaryText = stripHtml(product.shortDescription || product.description);

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="group relative mx-auto flex h-full w-full max-w-[250px] flex-col border border-white/10 bg-[#090706] transition duration-300 hover:border-[#c79d63]/28"
    >
      <div className="relative overflow-hidden">
        {product.badge ? (
          <div className="absolute left-3 top-3 z-10">
            <span className="border border-[#ad8451]/18 bg-[rgba(8,7,6,0.86)] px-2.5 py-1.5 text-[9px] uppercase tracking-[0.24em] text-[#e5c38f]">
              {product.badge}
            </span>
          </div>
        ) : null}
        {inspiredReference ? (
          <div className="absolute right-3 top-3 z-10 max-w-[60%]">
            <span className="block border border-[#c79d63]/28 bg-[rgba(8,7,6,0.86)] px-2.5 py-1.5 text-[9px] uppercase tracking-[0.18em] text-[#f3d39b]">
              Inspired By {inspiredReference}
            </span>
          </div>
        ) : null}

        <img
          src={product.image}
          alt={product.name}
          className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          loading="lazy"
          decoding="async"
        />

        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(8,7,6,0.88)_100%)] opacity-0 transition duration-300 group-hover:opacity-100" />
        <div className="absolute inset-x-2.5 bottom-2.5 translate-y-3 border border-white/10 bg-[rgba(8,7,6,0.88)] p-2.5 opacity-0 backdrop-blur-md transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#d1b07a]">{product.category}</p>
              <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-white/82">
                {summaryText}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onQuickView?.(product)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/10 text-white/75 transition hover:border-[#c79d63]/35 hover:text-[#e5c38f]"
            >
              <FiEye size={15} />
            </button>
          </div>
          {quickNotes.length ? (
            <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-white/45">
              {quickNotes.join(" / ")}
            </p>
          ) : null}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={async () => {
                if (!isAuthenticated) {
                  navigate("/auth", { state: { from: location.pathname } });
                  return;
                }
                await toggleWishlist(product._id);
                toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
              }}
              className={`inline-flex h-9 w-9 items-center justify-center border transition ${
                isWishlisted
                  ? "border-[#f36b7f]/60 bg-[#3a1118] text-[#ff6b81]"
                  : "border-white/10 text-white/80 hover:border-[#c79d63]/35 hover:text-[#e5c38f]"
              }`}
              aria-pressed={isWishlisted}
            >
              <FiHeart size={14} fill={isWishlisted ? "currentColor" : "none"} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  navigate("/auth", { state: { from: location.pathname } });
                  return;
                }
                onQuickView?.(product);
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 border border-[#ad8451] bg-[#ad8451] px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-black"
            >
              <FiPlus size={14} />
              Add
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-3 py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#d1b07a]">{product.category}</p>
            <h3 className="mt-1.5 line-clamp-2 font-display text-[1.02rem] leading-tight text-[#fff7eb]">
              {product.name}
            </h3>
          </div>
          <p className="shrink-0 pt-1 text-xs text-white/42">{product.rating}/5</p>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/36">{typeSummary}</p>
            {inspiredReference ? <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#c79d63]">Inspired Alternative</p> : null}
            <p className="mt-1 text-[0.95rem] font-medium text-[#e5c38f]">{formatPrice(displayPrice)}</p>
          </div>
          <Link
            to={`/perfume/${product.slug}`}
            className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#e5c38f] transition hover:text-white"
          >
            View
            <FiArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
