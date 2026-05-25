import { useState } from "react";
import { toast } from "react-hot-toast";
import { Link, useNavigate } from "react-router";
import { AuthPromptModal } from "../components/common/AuthPromptModal";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";
import { formatPrice } from "../utils/format";

export function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { cart, updateCartQuantity } = useStore();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const [isGuestPromptOpen, setIsGuestPromptOpen] = useState(false);

  if (!isAuthenticated) {
    return (
      <section className="py-16 sm:py-20">
        <div className="page-shell">
          <div className="mx-auto max-w-3xl border border-white/10 bg-[rgba(255,255,255,0.02)] px-6 py-12 text-center sm:px-10 sm:py-16">
            <p className="text-[11px] uppercase tracking-[0.32em] text-[#c79d63]">Cart</p>
            <h1 className="mt-4 font-display text-4xl text-[#fff8ef] sm:text-5xl">Login to view your bag</h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/58 sm:text-base">
              Your shopping bag is available after login. Sign in to save items, review your bag, and continue to checkout.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link to="/auth" state={{ from: "/cart" }} className="gold-button">
                Login
              </Link>
              <Link to="/shop" className="ghost-button">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 sm:py-20">
      <div className="page-shell">
        <div className="mx-auto grid max-w-[1320px] gap-8 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
          <div className="min-w-0">
            <div className="border-b border-white/8 pb-8">
              <p className="text-[11px] uppercase tracking-[0.32em] text-[#c79d63]">Cart</p>
              <h1 className="mt-4 font-display text-4xl text-[#fff8ef] sm:text-5xl">Your bag</h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/58 sm:text-base">
                Review your items, adjust quantity, and continue to checkout.
              </p>
              <div className="mt-6 flex flex-wrap gap-6 text-xs uppercase tracking-[0.22em] text-white/42">
                <span>{cart.length} items</span>
                <span>Free shipping</span>
                <span>{formatPrice(subtotal)} subtotal</span>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              {cart.map((item) => (
                <article
                  key={`${item.productId}-${item.purchaseType || "default"}-${item.sizeLabel || "default"}`}
                  className="border border-white/10 bg-[rgba(255,255,255,0.02)] px-4 py-4 sm:px-5"
                >
                  <div className="grid gap-4 sm:grid-cols-[80px_minmax(0,1fr)] lg:grid-cols-[80px_minmax(0,1fr)_140px_130px] lg:items-center lg:gap-5">
                    <img src={item.image} alt={item.name} className="h-[96px] w-[80px] object-cover" />

                    <div className="min-w-0">
                      <h3 className="line-clamp-2 font-display text-[1.4rem] leading-tight text-[#fff8ef] sm:text-[1.7rem]">
                        {item.name}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.22em] text-white/42">
                        {item.purchaseLabel ? <span className="border border-white/10 px-2 py-1">{item.purchaseLabel}</span> : null}
                        {item.sizeLabel ? <span className="border border-white/10 px-2 py-1">{item.sizeLabel}</span> : null}
                      </div>
                    </div>

                    <div className="lg:justify-self-center">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-white/36 lg:text-center">Quantity</p>
                      <div className="mt-2 inline-flex items-center border border-white/10">
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center text-base text-white/78 transition hover:bg-white/8"
                          onClick={() => updateCartQuantity(item.productId, item.quantity - 1, item.sizeLabel || "", item.purchaseType || "")}
                        >
                          -
                        </button>
                        <span className="min-w-9 text-center text-sm font-medium text-white">{String(item.quantity).padStart(2, "0")}</span>
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center text-base text-white/78 transition hover:bg-white/8"
                          onClick={() => updateCartQuantity(item.productId, item.quantity + 1, item.sizeLabel || "", item.purchaseType || "")}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="lg:justify-self-end lg:text-right">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-white/36">Price</p>
                      <p className="mt-1 text-xs text-white/56">{formatPrice(item.price)} each</p>
                      <p className="mt-1 text-[1.6rem] font-semibold text-[#f0d7a1]">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}

              {!cart.length ? (
                <div className="border border-white/10 px-6 py-12 text-center sm:px-10">
                  <p className="text-sm uppercase tracking-[0.28em] text-[#c6a15b]">Cart Empty</p>
                  <p className="mt-4 text-base leading-8 text-white/58">
                    Your cart is empty. Add a signature bottle to continue.
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <aside className="border border-white/10 bg-[rgba(255,255,255,0.02)] p-6 sm:p-7 xl:sticky xl:top-32">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#c6a15b]">Summary</p>
            <h2 className="mt-4 font-display text-3xl leading-tight text-[#fff8ef]">Order summary</h2>
            <div className="mt-6 space-y-4 text-sm text-white/68">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="text-sm text-white">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Shipping</span>
                <span className="text-sm text-white">Free</span>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-base text-white">
                <span>Total</span>
                <span className="text-xl font-semibold text-[#f0d7a1]">{formatPrice(subtotal)}</span>
              </div>
            </div>
            <button
              type="button"
              className="gold-button mt-8 w-full"
              onClick={() => {
                if (!cart.length) {
                  toast.error("Your cart is empty");
                  return;
                }
                if (!isAuthenticated) {
                  setIsGuestPromptOpen(true);
                  return;
                }
                navigate("/checkout");
              }}
            >
              Proceed to Checkout
            </button>
            <AuthPromptModal
              isOpen={isGuestPromptOpen}
              onClose={() => setIsGuestPromptOpen(false)}
              intent="cart"
              from="/cart"
              title="Login to continue checkout"
              copy="Sign in to review your bag, save your items, and continue to checkout."
              secondaryLabel="Continue Shopping"
            />
          </aside>
        </div>
      </div>
    </section>
  );
}
