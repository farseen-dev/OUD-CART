import { FiHeart, FiShoppingBag, FiX } from "react-icons/fi";
import { Link } from "react-router";

const iconMap = {
  cart: FiShoppingBag,
  wishlist: FiHeart,
};

export function AuthPromptModal({
  isOpen,
  onClose,
  title,
  copy,
  from = "/",
  intent = "cart",
  loginLabel = "Login",
  secondaryLabel = "Continue Shopping",
  secondaryTo = "/shop",
}) {
  if (!isOpen) {
    return null;
  }

  const Icon = iconMap[intent] || FiShoppingBag;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div
        className="relative w-full max-w-md border border-[#ad8451]/18 bg-[linear-gradient(180deg,rgba(15,12,10,0.98),rgba(7,6,5,0.99))] p-7 text-center text-[#f7f1e7] shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/70 transition hover:border-[#c79d63]/35 hover:text-[#f0dec0]"
          onClick={onClose}
        >
          <FiX size={18} />
        </button>
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#ad8451]/18 bg-[radial-gradient(circle_at_top,rgba(173,132,81,0.18),rgba(255,255,255,0.03)_60%,rgba(255,255,255,0.02))] text-[#e5c38f]">
          <Icon size={30} />
        </div>
        <p className="mt-6 text-[10px] uppercase tracking-[0.34em] text-[#c79d63]">
          {intent === "wishlist" ? "Wishlist" : "Cart"}
        </p>
        <h2 className="mt-4 font-display text-4xl leading-tight text-[#fff7eb]">{title}</h2>
        <p className="mt-4 text-sm leading-7 text-white/60">{copy}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to="/auth" state={{ from }} className="gold-button" onClick={onClose}>
            {loginLabel}
          </Link>
          <Link to={secondaryTo} className="ghost-button" onClick={onClose}>
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
