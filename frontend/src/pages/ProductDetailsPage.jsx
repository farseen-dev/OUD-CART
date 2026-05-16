import { useState } from "react";
import { toast } from "react-hot-toast";
import { Link, useParams } from "react-router";
import { StatusView } from "../components/common/StatusView";
import { useStore } from "../contexts/StoreContext";
import { formatPrice } from "../utils/format";

export function ProductDetailsPage() {
  const { slug } = useParams();
  const { getProductBySlug, products, addToCart, toggleWishlist, wishlist, isBootstrapping } = useStore();
  const product = getProductBySlug(slug);
  const relatedProducts = products.filter((item) => item.slug !== slug).slice(0, 3);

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
      addToCart={addToCart}
      toggleWishlist={toggleWishlist}
      wishlist={wishlist}
    />
  );
}

function ProductDetailsContent({ product, relatedProducts, addToCart, toggleWishlist, wishlist }) {
  const [activeImage, setActiveImage] = useState(product.gallery?.[0] || product.image || "");
  const [quantity, setQuantity] = useState(1);
  const [selectedPurchaseType, setSelectedPurchaseType] = useState(product.defaultPurchaseType || product.purchaseOptions?.[0]?.type || "original");
  const [selectedSize, setSelectedSize] = useState(
    product.purchaseOptions?.find((item) => item.type === (product.defaultPurchaseType || product.purchaseOptions?.[0]?.type || "original"))?.sizeOptions?.[0]?.label ||
      product.sizeOptions?.[0]?.label ||
      product.size ||
      "",
  );

  const selectedPurchaseOption =
    product.purchaseOptions?.find((item) => item.type === selectedPurchaseType) ||
    product.purchaseOptions?.find((item) => item.type === product.defaultPurchaseType) ||
    product.purchaseOptions?.[0] ||
    null;
  const activeSizeOptions = selectedPurchaseOption?.sizeOptions?.length ? selectedPurchaseOption.sizeOptions : product.sizeOptions || [];
  const selectedSizeOption =
    activeSizeOptions.find((item) => item.label === selectedSize) ||
    activeSizeOptions[0] ||
    null;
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

  return (
    <section className="page-shell py-14">
      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <div className="glass-panel overflow-hidden rounded-[34px]" data-zoom>
            <img src={activeImage} alt={product.name} className="h-[620px] w-full object-cover" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            {product.gallery.map((image) => (
              <button
                key={image}
                type="button"
                onClick={() => setActiveImage(image)}
                className={`overflow-hidden rounded-[22px] border ${activeImage === image ? "border-[#c6a15b]" : "border-white/10"}`}
              >
                <img src={image} alt={product.name} className="h-32 w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="eyebrow">{product.category}</p>
          <h1 className="section-title">{product.name}</h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-white/72">{product.description}</p>
          <div className="mt-8 flex items-center gap-5">
            <p className="text-3xl font-semibold text-[#f0d7a1]">{formatPrice(activePrice)}</p>
            <p className="text-sm uppercase tracking-[0.26em] text-white/50">{product.rating} out of 5</p>
          </div>

          {product.purchaseOptions?.length > 1 ? (
            <div className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-6">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Choose Version</p>
                <p className="text-sm text-white/55">{selectedPurchaseOption?.label}</p>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                {product.purchaseOptions.map((option) => (
                  <button
                    key={option.type}
                    type="button"
                    onClick={() => {
                      setSelectedPurchaseType(option.type);
                      setSelectedSize(option.sizeOptions?.[0]?.label || "");
                    }}
                    className={`rounded-full border px-5 py-3 text-sm transition ${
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
            <div className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-6">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Available Sizes</p>
                <p className="text-sm text-white/55">{availableStock} in stock</p>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                {activeSizeOptions.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedSize(item.label)}
                    className={`rounded-full border px-5 py-3 text-sm transition ${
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

          <div className="mt-10 rounded-[28px] border border-white/10 bg-white/5 p-6">
            <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">Fragrance Notes</p>
            <div className="mt-5 space-y-4">
              {product.notes.map((note) => (
                <div key={note.label}>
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
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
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
                const isWishlisted = wishlist.includes(product._id);
                await toggleWishlist(product._id);
                toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
              }}
            >
              {wishlist.includes(product._id) ? "Wishlisted" : "Add to Wishlist"}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-20">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="eyebrow">Related Products</p>
            <h2 className="font-display text-4xl">Continue your collection</h2>
          </div>
          <Link to="/shop" className="ghost-button">
            View All
          </Link>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {relatedProducts.map((item) => (
            <Link key={item._id} to={`/shop/${item.slug}`} className="glass-panel overflow-hidden rounded-[28px]">
              <img src={item.image} alt={item.name} className="h-80 w-full object-cover" />
              <div className="p-5">
                <h3 className="font-display text-3xl">{item.name}</h3>
                <p className="mt-2 text-sm text-white/60">{item.mood}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
