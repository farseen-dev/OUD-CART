import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { useState } from "react";
import { useStore } from "../../contexts/StoreContext";
import { formatPrice } from "../../utils/format";

function QuickViewContent({ product, onClose }) {
  const { addToCart } = useStore();
  const [selectedPurchaseType, setSelectedPurchaseType] = useState(product?.defaultPurchaseType || product?.purchaseOptions?.[0]?.type || "original");

  const selectedPurchaseOption =
    product?.purchaseOptions?.find((option) => option.type === selectedPurchaseType) ||
    product?.purchaseOptions?.find((option) => option.type === product?.defaultPurchaseType) ||
    product?.purchaseOptions?.[0] ||
    null;
  const defaultSize = selectedPurchaseOption?.sizeOptions?.[0]?.label || product?.sizeOptions?.[0]?.label || product?.size || "";
  const defaultSizeOption =
    selectedPurchaseOption?.sizeOptions?.find((item) => item.label === defaultSize) ||
    selectedPurchaseOption?.sizeOptions?.[0] ||
    product?.sizeOptions?.[0] ||
    null;
  const activePrice = defaultSizeOption?.discountPrice > 0
    ? defaultSizeOption.discountPrice
    : defaultSizeOption?.price > 0
      ? defaultSizeOption.price
      : selectedPurchaseOption?.discountPrice > 0
        ? selectedPurchaseOption.discountPrice
        : selectedPurchaseOption?.price ?? product.price;

  return (
    <motion.div
      key={product._id}
      className="glass-panel relative grid max-w-4xl gap-8 overflow-hidden rounded-[32px] p-5 md:grid-cols-2 md:p-8"
      initial={{ scale: 0.92, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.95, opacity: 0 }}
      onClick={(event) => event.stopPropagation()}
    >
      <img src={product.image} alt={product.name} className="h-full max-h-[520px] w-full rounded-[26px] object-cover" />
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
                {option.label}
              </button>
            ))}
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
          <p className="text-2xl font-semibold text-[#f0d7a1]">{formatPrice(activePrice)}</p>
          <button
            type="button"
            className="gold-button"
            onClick={() => {
              addToCart(product, 1, defaultSize, selectedPurchaseOption?.type || product?.defaultPurchaseType || "original");
              toast.success("Added to cart");
              onClose();
            }}
          >
            Add to Cart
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
