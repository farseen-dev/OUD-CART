import { useEffect, useState } from "react";
import { FiHeart, FiSearch, FiShoppingBag, FiUser } from "react-icons/fi";
import { NavLink, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { useStore } from "../../contexts/StoreContext";
import { Footer } from "./Footer";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Categories", to: "/categories" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState("");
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

            <NavLink
              to="/cart"
              aria-label="Cart"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition duration-300 hover:-translate-y-0.5 hover:text-[#f0dec0]"
            >
              <FiShoppingBag size={18} />
              {cart.length ? (
                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c6a15b] px-1 text-[10px] font-semibold text-black">
                  {cart.length}
                </span>
              ) : null}
            </NavLink>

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
