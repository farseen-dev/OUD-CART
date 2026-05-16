import { motion } from "framer-motion";
import Tilt from "react-parallax-tilt";
import { FiArrowUpRight, FiEye, FiHeart, FiPlus } from "react-icons/fi";
import { toast } from "react-hot-toast";
import { Link } from "react-router";
import { useStore } from "../../contexts/StoreContext";
import { formatPrice } from "../../utils/format";

export function ProductCard({ product, onQuickView }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const isWishlisted = wishlist.includes(product._id);
  const defaultPurchaseOption =
    product.purchaseOptions?.find((option) => option.type === product.defaultPurchaseType) ||
    product.purchaseOptions?.find((option) => option.type === "original") ||
    product.purchaseOptions?.[0] ||
    null;
  const defaultSize = defaultPurchaseOption?.sizeOptions?.[0]?.label || product.sizeOptions?.[0]?.label || product.size || "";
  const defaultSizeOption =
    defaultPurchaseOption?.sizeOptions?.find((item) => item.label === defaultSize) ||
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

  return (
    <Tilt tiltMaxAngleX={7} tiltMaxAngleY={7} glareEnable glareMaxOpacity={0.08} className="h-full">
      <motion.article
        whileHover={{ y: -8 }}
        transition={{ duration: 0.35 }}
        className="luxury-card group flex h-full flex-col"
      >
        <div className="relative overflow-hidden p-3">
          <div className="absolute left-4 top-4 z-10 flex gap-2">
            <span className="border border-[#ad8451]/22 bg-[rgba(8,7,6,0.84)] px-3 py-2 text-[10px] uppercase tracking-[0.3em] text-[#e5c38f]">
              {product.badge}
            </span>
          </div>

          <img
            src={product.image}
            alt={product.name}
            className="h-[360px] w-full rounded-[6px] object-cover transition duration-700 group-hover:scale-[1.04]"
            loading="lazy"
          />

          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between border border-[#ad8451]/14 bg-[rgba(8,7,6,0.78)] p-3 opacity-0 backdrop-blur-xl transition duration-500 group-hover:opacity-100">
            <button
              type="button"
              onClick={async () => {
                await toggleWishlist(product._id);
                toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
              }}
              className="inline-flex h-11 w-11 items-center justify-center border border-white/10 bg-white/[0.02] text-white/80 hover:text-[#e5c38f]"
            >
              <FiHeart size={16} />
            </button>
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="inline-flex h-11 w-11 items-center justify-center border border-white/10 bg-white/[0.02] text-white/80 hover:text-[#e5c38f]"
            >
              <FiEye size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                addToCart(product, 1, defaultSize, defaultPurchaseOption?.type || product.defaultPurchaseType || "original");
                toast.success("Added to cart");
              }}
              className="inline-flex h-11 w-11 items-center justify-center border border-[#ad8451] bg-[#ad8451] text-black"
            >
              <FiPlus size={16} />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col px-6 pb-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#d1b07a]">{product.category}</p>
            <p className="text-xs text-white/45">{product.rating}/5</p>
          </div>
          <h3 className="mt-3 font-display text-[2rem] leading-tight text-[#fff7eb]">{product.name}</h3>
          <p className="mt-3 text-sm leading-7 text-white/62">{product.description}</p>
          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-white/38">{typeSummary}</p>
              <p className="mt-2 text-xl font-medium text-[#e5c38f]">{formatPrice(displayPrice)}</p>
            </div>
            <Link
              to={`/shop/${product.slug}`}
              className="inline-flex items-center gap-2 border border-[#ad8451]/22 bg-transparent px-4 py-3 text-xs uppercase tracking-[0.28em] text-[#e5c38f] transition duration-300 hover:bg-[#ad8451] hover:text-[#0e0a07]"
            >
              Explore
              <FiArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </motion.article>
    </Tilt>
  );
}
