import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { useStore } from "../../contexts/StoreContext";
import { formatPrice } from "../../utils/format";

function QuickViewContent({ product, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addToCart, cart } = useStore();
  const gallery = useMemo(() => product?.gallery?.length ? product.gallery : [product?.image].filter(Boolean), [product]);
  const [activeImage, setActiveImage] = useState(gallery[0] || product?.image || "");
  const [selectedPurchaseType, setSelectedPurchaseType] = useState(product?.defaultPurchaseType || product?.purchaseOptions?.[0]?.type || "original");
  const [selectedSize, setSelectedSize] = useState("");

  useEffect(() => {
    setActiveImage(gallery[0] || product?.image || "");
  }, [gallery, product?.image]);

  const selectedPurchaseOption =
    product?.purchaseOptions?.find((option) => option.type === selectedPurchaseType) ||
    product?.purchaseOptions?.find((option) => option.type === product?.defaultPurchaseType) ||
    product?.purchaseOptions?.[0] ||
    null;
  const activeSizeOptions = selectedPurchaseOption?.sizeOptions?.length ? selectedPurchaseOption.sizeOptions : product?.sizeOptions || [];

  useEffect(() => {
    setSelectedSize((current) =>
      activeSizeOptions.some((item) => item.label === current)
        ? current
        : activeSizeOptions[0]?.label || product?.size || "",
    );
  }, [activeSizeOptions, product?.size]);

  const selectedSizeOption =
    activeSizeOptions.find((item) => item.label === selectedSize) ||
    selectedPurchaseOption?.sizeOptions?.[0] ||
    product?.sizeOptions?.[0] ||
    null;
  const activePrice = selectedSizeOption?.discountPrice > 0
    ? selectedSizeOption.discountPrice
    : selectedSizeOption?.price > 0
      ? selectedSizeOption.price
      : selectedPurchaseOption?.discountPrice > 0
        ? selectedPurchaseOption.discountPrice
        : selectedPurchaseOption?.price ?? product.price;
  const isSelectedVariantInCart = cart.some(
    (item) =>
      item.productId === product?._id
      && item.purchaseType === (selectedPurchaseOption?.type || product?.defaultPurchaseType || "original")
      && item.sizeLabel === selectedSize,
  );
  const selectedStock = Number(selectedSizeOption?.stock ?? product?.stock ?? 0);

  return (
    <motion.div
      key={product._id}
      className="glass-panel relative grid max-w-4xl gap-8 overflow-hidden rounded-[32px] p-5 md:grid-cols-2 md:p-8"
      initial={{ scale: 0.92, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.95, opacity: 0 }}
      onClick={(event) => event.stopPropagation()}
    >
      <div className="space-y-4">
        <img src={activeImage} alt={product.name} className="h-full max-h-[520px] w-full rounded-[26px] object-cover" />
        {gallery.length > 1 ? (
          <div className="grid grid-cols-4 gap-3">
            {gallery.map((image) => (
              <button
                key={image}
                type="button"
                onClick={() => setActiveImage(image)}
                className={`overflow-hidden rounded-[16px] border transition ${activeImage === image ? "border-[#c6a15b]" : "border-white/10 hover:border-white/25"}`}
              >
                <img src={image} alt={product.name} className="h-20 w-full object-cover" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="flex flex-col justify-center">
        <p className="eyebrow">{product.category}</p>
        <h3 className="font-display text-5xl leading-none">{product.name}</h3>
        <p className="mt-5 text-base leading-8 text-white/70">{product.description}</p>
        {product.purchaseOptions?.length > 1 ? (
          <div className="mt-6 flex flex-wrap gap-3">
            {product.purchaseOptions.map((option) => (
              <button
                key={option.type}
                type="button"
                onClick={() => setSelectedPurchaseType(option.type)}
                className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.2em] transition ${
                  selectedPurchaseType === option.type
                    ? "border-[#c6a15b] bg-[#c6a15b]/14 text-[#f0d7a1]"
                    : "border-white/10 text-white/60 hover:border-white/20"
                }`}
              >
                {option.label} {option.price ? `• ${formatPrice(option.price)}` : ""}
              </button>
            ))}
          </div>
        ) : null}
        {activeSizeOptions.length ? (
          <div className="mt-6">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs uppercase tracking-[0.26em] text-[#c6a15b]">Choose Size</p>
              <p className="text-xs uppercase tracking-[0.22em] text-white/42">{selectedStock} in stock</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              {activeSizeOptions.map((item) => {
                const itemPrice = item.discountPrice > 0 ? item.discountPrice : item.price || activePrice;
                return (
                  <button
                    key={`${selectedPurchaseType}-${item.label}`}
                    type="button"
                    onClick={() => setSelectedSize(item.label)}
                    className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.18em] transition ${
                      selectedSize === item.label
                        ? "border-[#c6a15b] bg-[#c6a15b]/14 text-[#f0d7a1]"
                        : "border-white/10 text-white/60 hover:border-white/20"
                    }`}
                  >
                    {item.label} • {formatPrice(itemPrice)}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
        <div className="mt-6 space-y-3">
          {product.notes.map((note) => (
            <div key={note.label}>
              <div className="mb-2 flex justify-between text-xs uppercase tracking-[0.26em] text-white/55">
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
        </div>
        <div className="mt-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-2xl font-semibold text-[#f0d7a1]">{formatPrice(activePrice)}</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.24em] text-white/45">
              {selectedPurchaseOption?.label || "Original"} {selectedSize ? `• ${selectedSize}` : ""}
            </p>
          </div>
          <button
            type="button"
            className="gold-button"
            onClick={() => {
              if (!isAuthenticated) {
                onClose();
                navigate("/auth", { state: { from: location.pathname } });
                return;
              }
              if (isSelectedVariantInCart) {
                onClose();
                navigate("/cart");
                return;
              }
              addToCart(product, 1, selectedSize, selectedPurchaseOption?.type || product?.defaultPurchaseType || "original");
              toast.success("Added to cart");
              onClose();
            }}
            disabled={selectedStock <= 0}
          >
            {selectedStock <= 0 ? "Out of Stock" : isSelectedVariantInCart ? "View Cart" : "Add to Cart"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function QuickViewModal({ product, onClose }) {
  return (
    <AnimatePresence>
      {product ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <QuickViewContent product={product} onClose={onClose} />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
