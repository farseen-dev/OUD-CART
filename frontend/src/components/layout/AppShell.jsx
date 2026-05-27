import { useEffect, useMemo, useRef, useState } from "react";
import { FiArrowLeft, FiHeart, FiLogOut, FiSearch, FiShoppingBag } from "react-icons/fi";
import { NavLink, useLocation, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { useStore } from "../../contexts/StoreContext";
import { formatPrice } from "../../utils/format";
import { Footer } from "./Footer";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

function getNameBadge(name = "") {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) {
    return "NA";
  }

  const firstInitial = parts[0].charAt(0).toUpperCase();
  if (parts.length === 1) {
    return firstInitial;
  }

  const lastPart = parts.length > 1 ? parts[parts.length - 1] : parts[0];
  const lastInitial = lastPart.charAt(lastPart.length - 1).toUpperCase();

  return `${firstInitial}${lastInitial}`;
}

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
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col border-l border-[#ad8451]/18 bg-[linear-gradient(180deg,rgba(15,12,10,0.98),rgba(7,6,5,0.99))] text-[#f7f1e7] shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-3 border-b border-white/8 px-5 py-5">
          <button type="button" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/80 transition hover:border-[#c79d63]/35 hover:bg-white/5 hover:text-[#f0dec0]">
            <FiArrowLeft size={20} />
          </button>
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#c79d63]">Cart</p>
            <h2 className="mt-1 font-display text-3xl text-[#fff7eb]">Bag</h2>
          </div>
        </div>

        {!cart.length ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-28 w-28 items-center justify-center rounded-[32px] border border-[#ad8451]/18 bg-[radial-gradient(circle_at_top,rgba(173,132,81,0.18),rgba(255,255,255,0.03)_60%,rgba(255,255,255,0.02))] text-[#e5c38f] shadow-[0_20px_60px_rgba(0,0,0,0.22)]">
              <FiShoppingBag size={40} />
            </div>
            <p className="mt-8 text-[10px] uppercase tracking-[0.34em] text-[#c79d63]">Waiting For A Signature Pick</p>
            <h3 className="mt-4 font-display text-4xl leading-tight text-[#fff7eb]">Your Shopping Bag Is Empty</h3>
            <p className="mt-5 max-w-xs text-base leading-8 text-white/58">
              This feels too light. Go on, add all your favourites.
            </p>
            <button
              type="button"
              className="mt-8 inline-flex items-center justify-center border border-[#ad8451] bg-[#ad8451] px-8 py-4 text-[11px] uppercase tracking-[0.26em] text-[#120d08] transition duration-300 hover:bg-[#c79d63] hover:shadow-[0_16px_40px_rgba(173,132,81,0.24)]"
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
                    className="rounded-[24px] border border-white/10 bg-[rgba(255,255,255,0.04)] p-4 backdrop-blur-xl"
                  >
                    <div className="grid grid-cols-[72px_minmax(0,1fr)] gap-4">
                      <img src={item.image} alt={item.name} className="h-[92px] w-[72px] rounded-xl object-cover" />
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-base font-semibold text-[#fff7eb]">{item.name}</p>
                        <div className="mt-2 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.18em] text-white/45">
                          {item.purchaseLabel ? <span className="rounded-full border border-white/10 px-2 py-1">{item.purchaseLabel}</span> : null}
                          {item.sizeLabel ? <span className="rounded-full border border-white/10 px-2 py-1">{item.sizeLabel}</span> : null}
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5">
                            <button
                              type="button"
                              className="inline-flex h-9 w-9 items-center justify-center text-white/78 transition hover:bg-white/8"
                              onClick={() => updateCartQuantity(item.productId, item.quantity - 1, item.sizeLabel || "", item.purchaseType || "")}
                            >
                              -
                            </button>
                            <span className="min-w-8 text-center text-sm font-medium text-[#fff7eb]">{String(item.quantity).padStart(2, "0")}</span>
                            <button
                              type="button"
                              className="inline-flex h-9 w-9 items-center justify-center text-white/78 transition hover:bg-white/8"
                              onClick={() => updateCartQuantity(item.productId, item.quantity + 1, item.sizeLabel || "", item.purchaseType || "")}
                            >
                              +
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-white/45">{formatPrice(item.price)} each</p>
                            <p className="text-xl font-semibold text-[#e5c38f]">{formatPrice(item.price * item.quantity)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="border-t border-white/8 px-5 py-5">
              <div className="space-y-3 text-sm text-white/58">
                <div className="flex items-center justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#fff7eb]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Shipping</span>
                  <span className="font-medium text-[#fff7eb]">Free</span>
                </div>
                <div className="flex items-center justify-between border-t border-white/8 pt-3 text-base">
                  <span className="font-semibold text-[#fff7eb]">Total</span>
                  <span className="text-2xl font-semibold text-[#e5c38f]">{formatPrice(subtotal)}</span>
                </div>
              </div>
              <button
                type="button"
                className="mt-5 w-full border border-[#ad8451] bg-[#ad8451] px-5 py-4 text-[11px] uppercase tracking-[0.24em] text-[#120d08] transition duration-300 hover:bg-[#c79d63] hover:shadow-[0_16px_40px_rgba(173,132,81,0.24)]"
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
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, logout, user } = useAuth();
  const { cart, wishlist, products } = useStore();
  const profilePath = isAdmin ? "/admin" : "/profile";
  const isProfileRoute = location.pathname === "/profile";
  const isCartRoute = location.pathname === "/cart";
  const isWishlistRoute = location.pathname === "/wishlist";
  const hideProfileShortcut = isProfileRoute || location.pathname === "/admin";
  const hideWishlistShortcut = isProfileRoute || isWishlistRoute;
  const hideCartShortcut = isProfileRoute || isCartRoute;
  const normalizedSearch = search.trim().toLowerCase();
  const suggestions = useMemo(() => {
    if (normalizedSearch.length < 2) {
      return [];
    }

    return products
      .filter((product) =>
        [
          product.name,
          product.brand,
          product.category,
          ...(product.notes || []).map((note) => note.label),
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(normalizedSearch)),
      )
      .slice(0, 5);
  }, [normalizedSearch, products]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 32);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = "";
    setIsCartOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!searchRef.current?.contains(event.target)) {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmedSearch = search.trim();
    setIsSearchOpen(false);
    navigate(trimmedSearch ? `/shop?search=${encodeURIComponent(trimmedSearch)}` : "/shop");
  };

  const handleSuggestionSelect = (destination, nextSearch = search) => {
    setSearch(nextSearch);
    setIsSearchOpen(false);
    navigate(destination);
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

          <nav className="order-3 hidden w-full items-center justify-center gap-8 xl:absolute xl:left-1/2 xl:top-1/2 xl:flex xl:w-max xl:-translate-x-1/2 xl:-translate-y-1/2">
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
            <div ref={searchRef} className="relative hidden lg:block">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-3 border-b border-[#ad8451]/24 px-1 py-2 lg:min-w-[160px] xl:min-w-[190px]"
              >
                <FiSearch className="text-white/45" size={16} />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setIsSearchOpen(true);
                  }}
                  onFocus={() => {
                    if (normalizedSearch.length >= 2) {
                      setIsSearchOpen(true);
                    }
                  }}
                  placeholder="Search perfumes"
                  className="w-28 bg-transparent text-sm text-white outline-none placeholder:text-white/28 xl:w-36"
                />
              </form>

              {isSearchOpen && normalizedSearch.length >= 2 ? (
                <div className="absolute right-0 top-full z-50 mt-3 w-[320px] overflow-hidden rounded-[24px] border border-[#ad8451]/18 bg-[rgba(11,9,8,0.98)] shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
                  {suggestions.length ? (
                    <div className="py-2">
                      {suggestions.map((product) => (
                        <button
                          key={product._id}
                          type="button"
                          onClick={() => handleSuggestionSelect(`/perfume/${product.slug}`, product.name || search)}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-white/6"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-12 w-12 rounded-2xl object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#fff7eb]">{product.name}</p>
                            <p className="truncate text-[11px] uppercase tracking-[0.22em] text-[#c79d63]">
                              {[product.brand, product.category].filter(Boolean).join(" • ")}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="px-4 py-4 text-sm text-white/55">No matching perfumes found.</p>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSuggestionSelect(`/shop?search=${encodeURIComponent(search.trim())}`)}
                    className="flex w-full items-center justify-between border-t border-white/8 px-4 py-3 text-left text-xs uppercase tracking-[0.24em] text-[#d9b57a] transition hover:bg-white/6 hover:text-white"
                  >
                    <span>Search for "{search.trim()}"</span>
                    <FiSearch size={14} />
                  </button>
                </div>
              ) : null}
            </div>

            {hideWishlistShortcut ? null : (
              <NavLink
                to="/wishlist"
                aria-label="Wishlist"
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition duration-300 hover:-translate-y-0.5 hover:text-[#f0dec0]"
              >
                <FiHeart size={18} />
                {isAuthenticated && wishlist.length ? (
                  <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-semibold text-black">
                    {wishlist.length}
                  </span>
                ) : null}
              </NavLink>
            )}

            {hideCartShortcut ? null : (
              <button
                type="button"
                aria-label="Cart"
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate("/cart");
                    return;
                  }
                  setIsCartOpen(true);
                }}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition duration-300 hover:-translate-y-0.5 hover:text-[#f0dec0]"
              >
                <FiShoppingBag size={18} />
                {isAuthenticated && cart.length ? (
                  <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c6a15b] px-1 text-[10px] font-semibold text-black">
                    {cart.length}
                  </span>
                ) : null}
              </button>
            )}

            {isAuthenticated ? (
              <>
                {!hideProfileShortcut ? (
                  <NavLink
                    to={profilePath}
                    aria-label={isAdmin ? "Admin atelier" : "Profile"}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/10 font-display text-lg text-[#f0d7a1] transition duration-300 hover:-translate-y-0.5 hover:border-[#f0dec0]/45 hover:bg-[#c6a15b]/16 hover:text-[#fff7eb]"
                  >
                    {getNameBadge(user?.name)}
                  </NavLink>
                ) : null}
                {isProfileRoute ? (
                  <button
                    type="button"
                    onClick={logout}
                    aria-label="Logout"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#c66d63]/22 px-4 text-[11px] uppercase tracking-[0.24em] text-[#f2c1bb] transition duration-300 hover:-translate-y-0.5 hover:border-[#c66d63]/38 hover:text-white"
                  >
                    <FiLogOut size={16} />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                ) : null}
              </>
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
