import { Link } from "react-router";
import { FiInstagram, FiMail, FiMapPin, FiSend } from "react-icons/fi";

const footerGroups = [
  {
    title: "Shop",
    links: [
      { label: "All Scents", to: "/shop" },
      { label: "Collections", to: "/categories" },
      { label: "Gift Sets", to: "/shop" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our Story", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "Admin Atelier", to: "/admin" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Shipping", to: "/contact" },
      { label: "Returns", to: "/contact" },
      { label: "Private Access", to: "/auth" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-[#040302] pt-0 text-[#f4ece0]">
      <div className="page-shell border-t border-[#ad8451]/14 py-14">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr_1fr_1fr_1.15fr]">
          <div>
            <p className="font-display text-5xl leading-none text-[#fff8ef]">Noir Oudh</p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.46em] text-[#c9a86f]">The essence of legacy</p>
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/58">
              Heritage-led fragrance for collectors who want the bottle, the ritual, and the atmosphere to feel timeless.
            </p>
          </div>

          {footerGroups.map((group) => (
            <div key={group.title}>
              <p className="text-[11px] uppercase tracking-[0.36em] text-[#cfb27e]">{group.title}</p>
              <div className="mt-5 space-y-3 text-sm text-white/64">
                {group.links.map((item) => (
                  <Link key={item.label} to={item.to} className="block transition hover:text-white">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}

          <div>
            <p className="text-[11px] uppercase tracking-[0.36em] text-[#cfb27e]">Stay Connected</p>
            <div className="mt-5 flex items-center rounded-full border border-white/10 bg-white/[0.03] px-4 py-3">
              <input
                type="email"
                placeholder="Your email"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/28"
              />
              <button type="button" aria-label="Send newsletter request" className="text-[#e4c995] transition hover:text-white">
                <FiSend size={16} />
              </button>
            </div>

            <div className="mt-6 space-y-3 text-sm text-white/60">
              <p className="flex items-center gap-3">
                <FiMail className="text-[#e4c995]" />
                <span>concierge@noiroudh.house</span>
              </p>
              <p className="flex items-center gap-3">
                <FiMapPin className="text-[#e4c995]" />
                <span>Dubai Design District</span>
              </p>
              <p className="flex items-center gap-3">
                <FiInstagram className="text-[#e4c995]" />
                <span>Private consultations daily</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
