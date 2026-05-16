import { toast } from "react-hot-toast";
import { useNavigate } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";
import { formatPrice } from "../utils/format";

export function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { cart, updateCartQuantity } = useStore();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section className="page-shell py-20 sm:py-24">
      <div className="grid gap-12 xl:grid-cols-[minmax(0,1.18fr)_minmax(360px,0.82fr)] xl:gap-16">
        <div className="max-w-4xl">
          <p className="eyebrow">Cart</p>
          <h1 className="mt-6 max-w-3xl font-display text-5xl leading-[0.92] text-[#fff8ef] sm:text-6xl lg:text-[5.2rem]">
            Your fragrance ritual.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-white/58 sm:text-lg">
            A quieter final check before checkout. Review your selection, refine quantity, and continue when everything feels right.
          </p>

          <div className="mt-12 space-y-6">
            {cart.map((item) => (
              <article
                key={`${item.productId}-${item.purchaseType || "default"}-${item.sizeLabel || "default"}`}
                className="glass-panel rounded-[32px] p-5 sm:p-7"
              >
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-8">
                  <img src={item.image} alt={item.name} className="h-36 w-28 rounded-[22px] object-cover sm:h-40 sm:w-32" />

                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-3xl leading-tight text-[#fff8ef] sm:text-[2.7rem]">
                      {item.name}
                    </h3>
                    <div className="mt-4 flex flex-wrap gap-3 text-[11px] uppercase tracking-[0.24em] text-white/42">
                      {item.purchaseLabel ? <span className="rounded-full border border-white/10 px-3 py-2">{item.purchaseLabel}</span> : null}
                      {item.sizeLabel ? <span className="rounded-full border border-white/10 px-3 py-2">Size {item.sizeLabel}</span> : null}
                    </div>
                  </div>

                  <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between lg:min-w-[300px] lg:flex-col lg:items-stretch">
                    <div className="flex items-center gap-3 text-sm text-white/60">
                      <span className="text-[11px] uppercase tracking-[0.24em] text-white/38">Quantity</span>
                      <div className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.02] p-1">
                        <button
                          type="button"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-lg text-white/82 transition hover:bg-white/8"
                          onClick={() => updateCartQuantity(item.productId, item.quantity - 1, item.sizeLabel || "", item.purchaseType || "")}
                        >
                          -
                        </button>
                        <span className="min-w-12 text-center text-sm font-medium text-white">0{item.quantity}</span>
                        <button
                          type="button"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-lg text-white/82 transition hover:bg-white/8"
                          onClick={() => updateCartQuantity(item.productId, item.quantity + 1, item.sizeLabel || "", item.purchaseType || "")}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="text-left sm:text-right lg:text-left">
                      <p className="text-[11px] uppercase tracking-[0.24em] text-white/38">Line Total</p>
                      <p className="mt-2 text-3xl font-semibold text-[#f0d7a1]">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
            {!cart.length ? (
              <div className="glass-panel rounded-[32px] px-6 py-12 text-center sm:px-10">
                <p className="text-sm uppercase tracking-[0.28em] text-[#c6a15b]">Cart Empty</p>
                <p className="mt-4 text-base leading-8 text-white/58">
                  Your cart is empty. Add a signature bottle to continue.
                </p>
              </div>
            ) : null}
          </div>
        </div>

        <aside className="glass-panel h-fit rounded-[32px] p-7 sm:p-9 xl:sticky xl:top-32">
          <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Checkout</p>
          <h2 className="mt-5 max-w-sm font-display text-4xl leading-tight text-[#fff8ef]">
            A composed finish before your order is placed.
          </h2>
          <div className="mt-8 space-y-5 text-sm text-white/70">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span className="text-base text-white">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Shipping</span>
              <span className="text-base text-white">Complimentary</span>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-5 text-base text-white">
              <span>Total</span>
              <span className="text-2xl font-semibold text-[#f0d7a1]">{formatPrice(subtotal)}</span>
            </div>
          </div>
          <button
            type="button"
            className="gold-button mt-10 w-full"
            onClick={() => {
              if (!cart.length) {
                toast.error("Your cart is empty");
                return;
              }
              if (!isAuthenticated) {
                toast.error("Please log in before checkout");
                navigate("/auth", { state: { from: "/cart" } });
                return;
              }
              navigate("/checkout");
            }}
          >
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </section>
  );
}
