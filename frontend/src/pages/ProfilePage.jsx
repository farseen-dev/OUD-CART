import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { FiClock, FiCreditCard, FiHeart, FiLogOut, FiMapPin, FiPackage, FiSettings, FiUser } from "react-icons/fi";
import { PageHero } from "../components/common/PageHero";
import { RouteGuard } from "../components/common/RouteGuard";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";
import { formatPrice } from "../utils/format";

const tabs = [
  { id: "overview", label: "Overview", icon: FiUser },
  { id: "orders", label: "Orders", icon: FiPackage },
  { id: "preferences", label: "Preferences", icon: FiHeart },
  { id: "settings", label: "Settings", icon: FiSettings },
];

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { orders, wishlist, cart } = useStore();
  const [activeTab, setActiveTab] = useState("overview");
  const [form, setForm] = useState({ name: "", phone: "" });

  useEffect(() => {
    setForm({
      name: user?.name || "",
      phone: user?.phone || "",
    });
  }, [user]);

  const totalSpend = useMemo(
    () => orders.reduce((sum, order) => sum + (order.totalAmount || order.total || 0), 0),
    [orders],
  );

  return (
    <RouteGuard>
      <section className="page-shell py-14">
        <PageHero
          eyebrow="Private Account"
          title="Your fragrance archive, rituals, and personal settings."
          copy="A more polished client area with order history, preferences, and account controls collected in one modern workspace."
          side={
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Orders", value: `${orders.length}`, icon: FiPackage },
                { label: "Wishlist", value: `${wishlist.length}`, icon: FiHeart },
                { label: "Spend", value: formatPrice(totalSpend), icon: FiCreditCard },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-[22px] border border-white/10 bg-black/20 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1]">
                        <Icon size={16} />
                      </span>
                      <p className="font-display text-3xl text-[#f0d7a1]">{item.value}</p>
                    </div>
                    <p className="mt-3 text-xs uppercase tracking-[0.26em] text-white/50">{item.label}</p>
                  </div>
                );
              })}
            </div>
          }
        />

        <div className="grid gap-8 xl:grid-cols-[0.38fr_0.62fr]">
          <aside className="dashboard-panel">
            <div className="border-b border-white/10 pb-6">
              <p className="eyebrow">Collector Profile</p>
              <h2 className="font-display text-5xl">{user?.name}</h2>
              <p className="mt-4 text-sm text-white/60">{user?.email}</p>
              <div className="mt-6 flex items-center gap-3 rounded-[22px] border border-white/10 bg-black/20 p-4 text-sm text-white/65">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1]">
                  <FiMapPin size={17} />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Default Region</p>
                  <p className="mt-1">Dubai concierge routing enabled</p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`dashboard-tab w-full justify-start ${active ? "dashboard-tab-active" : ""}`}
                  >
                    <Icon size={15} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button type="button" onClick={logout} className="ghost-button mt-8 w-full justify-center">
              <FiLogOut size={16} />
              <span className="ml-2">Logout</span>
            </button>
          </aside>

          <div className="space-y-8">
            {activeTab === "overview" ? (
              <>
                <div className="dashboard-panel">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Account Snapshot</p>
                      <h3 className="mt-3 font-display text-4xl">A refined overview of your membership.</h3>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.24em] text-white/60">
                      <FiClock size={14} />
                      Active since 2024
                    </span>
                  </div>
                  <div className="mt-8 grid gap-4 md:grid-cols-3">
                    {[
                      { label: "Current cart", value: `${cart.length} items` },
                      { label: "Open orders", value: `${orders.filter((item) => (item.orderStatus || item.status) !== "delivered").length}` },
                      { label: "Wishlist saves", value: `${wishlist.length}` },
                    ].map((item) => (
                      <div key={item.label} className="rounded-[22px] border border-white/10 bg-black/20 p-5">
                        <p className="text-xs uppercase tracking-[0.24em] text-white/45">{item.label}</p>
                        <p className="mt-3 font-display text-3xl text-[#f0d7a1]">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="dashboard-panel">
                  <h3 className="font-display text-4xl">Recent Orders</h3>
                  <div className="mt-6 space-y-4">
                    {orders.slice(0, 3).map((order) => (
                      <div key={order._id} className="rounded-[22px] border border-white/10 bg-black/20 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">{order._id}</p>
                            <p className="mt-2 text-sm text-white/60">{order.paymentMethod}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg text-[#f0d7a1]">{formatPrice(order.totalAmount || order.total)}</p>
                            <p className="text-sm text-white/60">{order.orderStatus || order.status}</p>
                            {order.trackingNumber ? <p className="mt-1 text-xs text-[#c6a15b]">{order.trackingNumber}</p> : null}
                          </div>
                        </div>
                      </div>
                    ))}
                    {!orders.length ? <p className="text-sm text-white/55">No orders yet. Your first ritual will appear here.</p> : null}
                  </div>
                </div>
              </>
            ) : null}

            {activeTab === "orders" ? (
              <div className="dashboard-panel">
                <h3 className="font-display text-4xl">Full Order History</h3>
                <div className="mt-6 space-y-4">
                  {orders.map((order) => (
                    <div key={order._id} className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                      <div className="grid gap-4 md:grid-cols-[1fr_auto_auto] md:items-start">
                        <div>
                          <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">{order._id}</p>
                          <p className="mt-2 text-sm text-white/55">
                            {order.items?.length || 0} items • {order.paymentMethod}
                          </p>
                          <div className="mt-3 text-sm leading-7 text-white/55">
                            <p>{order.shippingAddress?.name}</p>
                            <p>{order.shippingAddress?.fullAddress}</p>
                          </div>
                        </div>
                        <p className="text-lg text-[#f0d7a1]">{formatPrice(order.totalAmount || order.total)}</p>
                        <div className="text-right">
                          <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/65">
                            {order.orderStatus || order.status}
                          </span>
                          {order.trackingNumber ? <p className="mt-3 text-xs text-[#c6a15b]">{order.trackingNumber}</p> : null}
                        </div>
                      </div>
                    </div>
                  ))}
                  {!orders.length ? <p className="text-sm text-white/55">No order history available yet.</p> : null}
                </div>
              </div>
            ) : null}

            {activeTab === "preferences" ? (
              <div className="dashboard-panel">
                <h3 className="font-display text-4xl">Preferences</h3>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {[
                    { title: "Wishlist tracking", description: `${wishlist.length} perfumes currently saved for later.` },
                    { title: "Launch notifications", description: "Enabled for reserve drops and private campaign releases." },
                    { title: "Consultation mode", description: "Prepared for bespoke scent recommendations and gifting guidance." },
                    { title: "Shipping profile", description: "Primary destination can be expanded with address management next." },
                  ].map((item) => (
                    <div key={item.title} className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                      <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">{item.title}</p>
                      <p className="mt-3 text-sm leading-7 text-white/65">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {activeTab === "settings" ? (
              <div className="dashboard-panel">
                <h3 className="font-display text-4xl">Account Settings</h3>
                <form
                  className="mt-6 grid gap-4"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    try {
                      await updateProfile(form);
                      toast.success("Profile updated");
                    } catch (error) {
                      toast.error(error.message);
                    }
                  }}
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    <input
                      className="field-input"
                      value={form.name}
                      onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                      placeholder="Full name"
                    />
                    <input
                      className="field-input"
                      value={form.phone}
                      onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                      placeholder="Phone number"
                    />
                  </div>
                  <input className="field-input" value={user?.email || ""} disabled />
                  <div className="flex flex-wrap gap-3">
                    <button type="submit" className="gold-button">
                      Save Profile
                    </button>
                    <button type="button" className="ghost-button" onClick={logout}>
                      Logout
                    </button>
                  </div>
                </form>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </RouteGuard>
  );
}
