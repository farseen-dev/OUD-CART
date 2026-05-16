import { Link } from "react-router";

export function OrderSuccessPage() {
  return (
    <section className="page-shell py-20">
      <div className="glass-panel mx-auto max-w-3xl rounded-[36px] p-10 text-center">
        <p className="eyebrow">Order Success</p>
        <h1 className="section-title">Your fragrance ritual is confirmed.</h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-white/70">
          A private confirmation and dispatch timeline have been prepared. Razorpay completion and order tracking
          hooks can connect directly to the backend order flow.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link to="/profile" className="gold-button">
            View Orders
          </Link>
          <Link to="/shop" className="ghost-button">
            Continue Shopping
          </Link>
        </div>
      </div>
    </section>
  );
}
