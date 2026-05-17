import { useEffect, useState } from "react";
import { FiArrowLeft, FiHeart, FiSearch, FiShoppingBag, FiUser, FiX } from "react-icons/fi";
import { NavLink, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { useStore } from "../../contexts/StoreContext";
import { formatPrice } from "../../utils/format";
import { Footer } from "./Footer";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Categories", to: "/categories" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

function CartDrawer({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { cart, updateCartQuantity } = useStore();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    if (!isOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70]">
      <button
        type="button"
        aria-label="Close cart"
        className="absolute inset-0 bg-black/55"
        onClick={onClose}
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col border-l border-black/10 bg-white text-[#111827] shadow-[0_20px_80px_rgba(0,0,0,0.35)]">
        <div className="flex items-center gap-3 border-b border-black/10 px-5 py-5">
          <button type="button" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#111827] transition hover:bg-black/5">
            <FiArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-semibold">Bag</h2>
        </div>

        {!cart.length ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-28 w-28 items-center justify-center rounded-[32px] bg-[#fbe6e2] text-[#f36c6c]">
              <FiShoppingBag size={40} />
            </div>
            <h3 className="mt-8 text-4xl font-semibold leading-tight text-[#001b44]">Your Shopping Bag is Empty</h3>
            <p className="mt-5 max-w-xs text-lg leading-8 text-[#4b5563]">
              This feels too light. Go on, add all your favourites.
            </p>
            <button
              type="button"
              className="mt-8 rounded-xl bg-[#e6006e] px-8 py-4 text-lg font-semibold text-white transition hover:bg-[#cc005f]"
              onClick={() => {
                onClose();
                navigate("/shop");
              }}
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <div className="space-y-4">
                {cart.map((item) => (
                  <article
                    key={`${item.productId}-${item.purchaseType || "default"}-${item.sizeLabel || "default"}`}
                    className="rounded-2xl border border-black/10 bg-[#faf8f6] p-4"
                  >
                    <div className="grid grid-cols-[72px_minmax(0,1fr)] gap-4">
                      <img src={item.image} alt={item.name} className="h-[92px] w-[72px] rounded-xl object-cover" />
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-base font-semibold text-[#111827]">{item.name}</p>
                        <div className="mt-2 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.18em] text-[#6b7280]">
                          {item.purchaseLabel ? <span className="rounded-full border border-black/10 px-2 py-1">{item.purchaseLabel}</span> : null}
                          {item.sizeLabel ? <span className="rounded-full border border-black/10 px-2 py-1">{item.sizeLabel}</span> : null}
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-full border border-black/10 bg-white">
                            <button
                              type="button"
                              className="inline-flex h-9 w-9 items-center justify-center text-[#111827] transition hover:bg-black/5"
                              onClick={() => updateCartQuantity(item.productId, item.quantity - 1, item.sizeLabel || "", item.purchaseType || "")}
                            >
                              -
                            </button>
                            <span className="min-w-8 text-center text-sm font-medium text-[#111827]">{String(item.quantity).padStart(2, "0")}</span>
                            <button
                              type="button"
                              className="inline-flex h-9 w-9 items-center justify-center text-[#111827] transition hover:bg-black/5"
                              onClick={() => updateCartQuantity(item.productId, item.quantity + 1, item.sizeLabel || "", item.purchaseType || "")}
                            >
                              +
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-[#6b7280]">{formatPrice(item.price)} each</p>
                            <p className="text-xl font-semibold text-[#111827]">{formatPrice(item.price * item.quantity)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="border-t border-black/10 px-5 py-5">
              <div className="space-y-3 text-sm text-[#4b5563]">
                <div className="flex items-center justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#111827]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Shipping</span>
                  <span className="font-medium text-[#111827]">Free</span>
                </div>
                <div className="flex items-center justify-between border-t border-black/10 pt-3 text-base">
                  <span className="font-semibold text-[#111827]">Total</span>
                  <span className="text-2xl font-semibold text-[#111827]">{formatPrice(subtotal)}</span>
                </div>
              </div>
              <button
                type="button"
                className="mt-5 w-full rounded-xl bg-[#111827] px-5 py-4 text-base font-semibold text-white transition hover:bg-[#000]"
                onClick={() => {
                  if (!isAuthenticated) {
                    onClose();
                    navigate("/auth", { state: { from: "/cart" } });
                    return;
                  }
                  onClose();
                  navigate("/checkout");
                }}
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();
  const { cart, wishlist } = useStore();
  const profilePath = isAdmin ? "/admin" : "/profile";
  const hideProfileShortcut = location.pathname === "/profile" || location.pathname === "/admin";

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 32);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    navigate(`/shop?search=${encodeURIComponent(search)}`);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-5 sm:px-6 lg:px-10">
      <div
        className={`mx-auto max-w-[1440px] transition duration-500 ${
          scrolled
            ? "border-b border-[#ad8451]/22 bg-[rgba(8,7,6,0.84)] px-4 shadow-[0_18px_60px_rgba(0,0,0,0.3)] backdrop-blur-2xl sm:px-5"
            : "px-1"
        }`}
      >
        <div className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-4 py-3 lg:py-4">
          <NavLink to="/" className="group flex min-w-0 items-center gap-4">
            <div className="min-w-0">
              <p className="font-display text-[2.1rem] leading-none tracking-[0.08em] text-[#fffaf3] transition duration-300 group-hover:text-white sm:text-[2.35rem]">
                Noir Oudh
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.42em] text-[#d7bd86]/88">The essence of legacy</p>
            </div>
          </NavLink>

          <nav className="order-3 hidden w-full items-center justify-center gap-8 xl:order-none xl:flex xl:w-auto xl:flex-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative text-[11px] uppercase tracking-[0.34em] transition duration-300 ${
                    isActive
                      ? "border-b border-[#ad8451] pb-2 text-[#f4dfb0]"
                      : "text-white/72 hover:text-white"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden items-center gap-3 border-b border-[#ad8451]/24 px-1 py-2 lg:flex lg:min-w-[160px] xl:min-w-[190px]"
            >
              <FiSearch className="text-white/45" size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search perfumes"
                className="w-28 bg-transparent text-sm text-white outline-none placeholder:text-white/28 xl:w-36"
              />
            </form>

            <NavLink
              to="/wishlist"
              aria-label="Wishlist"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition duration-300 hover:-translate-y-0.5 hover:text-[#f0dec0]"
            >
              <FiHeart size={18} />
              {wishlist.length ? (
                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-semibold text-black">
                  {wishlist.length}
                </span>
              ) : null}
            </NavLink>

            <button
              type="button"
              aria-label="Cart"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition duration-300 hover:-translate-y-0.5 hover:text-[#f0dec0]"
            >
              <FiShoppingBag size={18} />
              {cart.length ? (
                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c6a15b] px-1 text-[10px] font-semibold text-black">
                  {cart.length}
                </span>
              ) : null}
            </button>

            {isAuthenticated ? (
              !hideProfileShortcut ? (
                <NavLink
                  to={profilePath}
                  aria-label={isAdmin ? "Admin atelier" : "Profile"}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/14 text-white transition duration-300 hover:-translate-y-0.5 hover:border-[#f0dec0]/45 hover:text-[#f0dec0]"
                >
                  <FiUser size={18} />
                </NavLink>
              ) : null
            ) : (
              <NavLink to="/auth" className="border border-[#ad8451]/70 px-5 py-3 text-[11px] uppercase tracking-[0.32em] text-[#e5c38f] transition duration-300 hover:bg-[#ad8451] hover:text-[#15110d]">
                Enter The House
              </NavLink>
            )}
          </div>
        </div>
      </div>
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </header>
  );
}

export function AppShell({ children }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isHomeRoute = location.pathname === "/";

  return (
    <div className="relative min-h-screen">
      {isAdminRoute ? null : <Navbar />}
      <main className={`relative overflow-x-hidden ${isAdminRoute ? "" : isHomeRoute ? "" : "pt-28"}`}>{children}</main>
      {isAdminRoute ? null : <div className="section-divider" />}
      {isAdminRoute ? null : <Footer />}
    </div>
  );
}
