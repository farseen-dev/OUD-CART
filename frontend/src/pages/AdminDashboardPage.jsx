import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
  FiArrowRight,
  FiBarChart2,
  FiBox,
  FiChevronRight,
  FiEdit3,
  FiGrid,
  FiImage,
  FiLogOut,
  FiPackage,
  FiTruck,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { Link } from "react-router";
import { RouteGuard } from "../components/common/RouteGuard";
import { StatusView } from "../components/common/StatusView";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";
import { formatPrice } from "../utils/format";

const orderStatuses = ["processing", "packed", "shipped", "delivered", "cancelled"];
const LOW_STOCK_THRESHOLD = 3;

const adminTabs = [
  { id: "overview", label: "Overview", icon: FiGrid },
  { id: "images", label: "Images", icon: FiImage },
  { id: "products", label: "Products", icon: FiBox },
  { id: "users", label: "Users", icon: FiUsers },
  { id: "orders", label: "Orders", icon: FiPackage },
];

function Sidebar({ activeTab, setActiveTab, onLogout }) {
  return (
    <aside className="admin-sidebar-panel sticky top-6 h-fit">
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs uppercase tracking-[0.34em] text-[#d2b27a]">Admin Panel</p>
        <h1 className="mt-3 font-display text-4xl text-[#fff9f1]">Noir Oudh</h1>
        <p className="mt-3 text-sm leading-7 text-white/58">Editorial control for products, customers, and order fulfillment.</p>
      </div>

      <div className="mt-6 grid gap-3">
        {adminTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-between rounded-[18px] border px-4 py-3 text-sm uppercase tracking-[0.24em] transition duration-300 ${
                active
                  ? "border-[#d3b98d]/32 bg-[linear-gradient(135deg,rgba(211,185,141,0.18),rgba(211,185,141,0.08))] text-[#f6e7c6] shadow-[0_14px_28px_rgba(0,0,0,0.18)]"
                  : "border-white/10 bg-white/[0.03] text-white/68 hover:-translate-y-0.5 hover:border-[#d3b98d]/24 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={15} />
                {tab.label}
              </span>
              <FiChevronRight size={14} />
            </button>
          );
        })}
      </div>

      <button type="button" onClick={onLogout} className="admin-dark-button mt-8 w-full">
        <FiLogOut size={16} />
        <span className="ml-2">Logout</span>
      </button>
    </aside>
  );
}

function UserOrdersModal({ summary, onClose }) {
  if (!summary) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-3xl rounded-[30px] border border-white/10 bg-[#0c0c0d] p-6 shadow-[0_30px_120px_rgba(0,0,0,0.45)]">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Customer Summary</p>
            <h3 className="mt-2 font-display text-4xl text-white">{summary.user.name}</h3>
            <p className="mt-2 text-sm text-white/55">{summary.user.email}</p>
          </div>
          <button type="button" onClick={onClose} className="admin-icon-button">
            <FiX size={15} />
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Total Orders</p>
            <p className="mt-3 font-display text-4xl text-[#f0d7a1]">{summary.totalOrders}</p>
          </div>
          <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Total Spend</p>
            <p className="mt-3 font-display text-4xl text-[#f0d7a1]">{formatPrice(summary.totalSpend || 0)}</p>
          </div>
          <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Recent Orders</p>
            <p className="mt-3 font-display text-4xl text-[#f0d7a1]">{summary.recentOrders.length}</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {summary.recentOrders.map((order) => (
            <div key={order._id} className="rounded-[22px] border border-white/10 bg-black/20 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">{order._id}</p>
                  <p className="mt-2 text-sm text-white/55">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <p className="text-sm text-white/70">{order.orderStatus}</p>
                <p className="text-lg text-[#f0d7a1]">{formatPrice(order.totalAmount || 0)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InvoiceModal({ order, onClose, onSaveTracking }) {
  const [status, setStatus] = useState(order?.orderStatus || "processing");
  const [trackingNumber, setTrackingNumber] = useState(order?.trackingNumber || "");

  useEffect(() => {
    setStatus(order?.orderStatus || "processing");
    setTrackingNumber(order?.trackingNumber || "");
  }, [order]);

  if (!order) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 px-4 py-4 sm:px-6 sm:py-6" onClick={onClose}>
      <div
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-[30px] border border-white/10 bg-[#0c0c0d] p-5 shadow-[0_30px_120px_rgba(0,0,0,0.45)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex shrink-0 items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Invoice View</p>
            <h3 className="mt-2 font-display text-4xl text-white">Order {order._id}</h3>
            <p className="mt-2 text-sm text-white/55">{order.user?.name || order.shippingAddress?.name}</p>
          </div>
          <button type="button" onClick={onClose} className="admin-icon-button">
            <FiX size={15} />
          </button>
        </div>

        <div className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
          <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Items</p>
            <div className="mt-4 space-y-3">
              {order.items?.map((item) => (
                <div key={`${order._id}-${item.product}`} className="flex items-center justify-between rounded-[18px] border border-white/10 bg-black/20 p-4">
                  <div>
                    <p className="text-sm text-white">{item.name}</p>
                    <p className="mt-1 text-xs text-white/50">Qty {item.quantity}{item.sizeLabel ? ` • ${item.sizeLabel}` : ""}</p>
                  </div>
                  <p className="text-sm text-[#f0d7a1]">{formatPrice((item.price || 0) * (item.quantity || 1))}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Shipping Address</p>
              <div className="mt-4 text-sm leading-7 text-white/70">
                <p className="text-white">{order.shippingAddress?.name}</p>
                <p>{order.shippingAddress?.fullAddress}</p>
                <p>
                  {order.shippingAddress?.city}, {order.shippingAddress?.state}
                </p>
                <p>
                  {order.shippingAddress?.country} {order.shippingAddress?.zip}
                </p>
                <p>{order.shippingAddress?.phone}</p>
              </div>
            </div>

            <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Fulfillment</p>
              <div className="mt-4 grid gap-4">
                <select className="field-input" value={status} onChange={(event) => setStatus(event.target.value)}>
                  {orderStatuses.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <input
                  className="field-input"
                  placeholder="Tracking number"
                  value={trackingNumber}
                  onChange={(event) => setTrackingNumber(event.target.value)}
                />
                <button type="button" className="admin-primary-button justify-center" onClick={() => onSaveTracking(order._id, status, trackingNumber)}>
                  <FiTruck size={15} />
                  <span className="ml-2">Save Fulfillment</span>
                </button>
              </div>
            </div>

            <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Totals</p>
              <div className="mt-4 space-y-2 text-sm text-white/70">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{formatPrice(order.shippingAmount || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>{formatPrice(order.taxAmount || 0)}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 text-base text-white">
                  <span>Total</span>
                  <span>{formatPrice(order.totalAmount || 0)}</span>
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductInsightsModal({ product, adminOrders, onClose, onSaveStock, isSavingStock }) {
  const [sizeOptions, setSizeOptions] = useState(product?.sizeOptions || []);

  useEffect(() => {
    setSizeOptions(
      product?.sizeOptions?.length
        ? product.sizeOptions.map((item) => ({
            label: item.label || "",
            price: Number(item.price ?? product.price ?? 0),
            discountPrice: Number(item.discountPrice ?? product.discountPrice ?? 0),
            stock: Number(item.stock ?? 0),
          }))
        : product?.size
          ? [{ label: product.size, price: Number(product.price ?? 0), discountPrice: Number(product.discountPrice ?? 0), stock: Number(product.stock ?? 0) }]
          : [],
    );
  }, [product]);

  const salesSummary = useMemo(() => {
    if (!product) {
      return {
        unitsSold: 0,
        orderCount: 0,
        revenue: 0,
        lastOrderAt: null,
        recentSales: [],
      };
    }

    const matchedOrders = adminOrders
      .map((order) => {
        const matchedItems = (order.items || []).filter(
          (item) => item.product === product._id || item.product?._id === product._id || item.name === product.name,
        );

        if (!matchedItems.length) {
          return null;
        }

        return {
          orderId: order._id,
          customer: order.user?.name || order.shippingAddress?.name || "Customer",
          createdAt: order.createdAt,
          status: order.orderStatus,
          units: matchedItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
          revenue: matchedItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0),
        };
      })
      .filter(Boolean)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return {
      unitsSold: matchedOrders.reduce((sum, order) => sum + order.units, 0),
      orderCount: matchedOrders.length,
      revenue: matchedOrders.reduce((sum, order) => sum + order.revenue, 0),
      lastOrderAt: matchedOrders[0]?.createdAt || null,
      recentSales: matchedOrders.slice(0, 5),
    };
  }, [adminOrders, product]);

  if (!product) return null;

  const stockCount = Number(product.stock || 0);
  const stockTone = stockCount <= LOW_STOCK_THRESHOLD ? "Low Stock" : "Healthy";

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 px-4 py-4 sm:px-6 sm:py-6" onClick={onClose}>
      <div
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-5xl flex-col overflow-hidden rounded-[30px] border border-white/10 bg-[#0c0c0d] p-5 shadow-[0_30px_120px_rgba(0,0,0,0.45)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex shrink-0 items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Product Insights</p>
            <h3 className="mt-2 font-display text-3xl text-white sm:text-4xl">{product.name}</h3>
            <p className="mt-2 text-sm text-white/55">
              {product.brand} • {product.sku || "No SKU"} • {product.category}
            </p>
          </div>
          <button type="button" onClick={onClose} className="admin-icon-button">
            <FiX size={15} />
          </button>
        </div>

        <div className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1 max-h-[calc(100dvh-12rem)] sm:max-h-[calc(100dvh-13rem)]">
          <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:gap-6">
            <div className="space-y-6">
              <div className="overflow-hidden rounded-[22px] border border-white/10 bg-black/20">
                <img src={product.image} alt={product.name} className="h-56 w-full object-cover sm:h-64" />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Units Sold</p>
                  <p className="mt-3 font-display text-4xl text-[#f0d7a1]">{salesSummary.unitsSold}</p>
                </div>
                <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Sales Revenue</p>
                  <p className="mt-3 font-display text-4xl text-[#f0d7a1]">{formatPrice(salesSummary.revenue)}</p>
                </div>
                <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Orders</p>
                  <p className="mt-3 font-display text-4xl text-[#f0d7a1]">{salesSummary.orderCount}</p>
                </div>
              </div>

              <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Recent Sales</p>
                <p className="mt-2 text-sm text-white/55">
                  {salesSummary.lastOrderAt
                    ? `Last order on ${new Date(salesSummary.lastOrderAt).toLocaleDateString()}`
                    : "No sales have been recorded for this perfume yet."}
                </p>

                <div className="mt-4 space-y-3">
                  {salesSummary.recentSales.map((sale) => (
                    <div key={`${sale.orderId}-${sale.createdAt}`} className="rounded-[18px] border border-white/10 bg-black/20 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm text-white">{sale.customer}</p>
                          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-white/45">{sale.orderId}</p>
                        </div>
                        <p className="text-sm text-white/60">{sale.status}</p>
                        <p className="text-sm text-[#f0d7a1]">
                          {sale.units} pcs • {formatPrice(sale.revenue)}
                        </p>
                      </div>
                    </div>
                  ))}
                  {!salesSummary.recentSales.length ? <p className="text-sm text-white/55">No sales entries found for this product.</p> : null}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Stock Details</p>
                <div className="mt-4 space-y-3 text-sm text-white/70">
                  <div className="flex justify-between">
                    <span>Total Stock</span>
                    <span className="text-[#f0d7a1]">{stockCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status</span>
                    <span className="text-white">{stockTone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Price</span>
                    <span>{formatPrice(product.price || 0)}</span>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  {sizeOptions.map((item, index) => (
                    <div key={`${item.label || "size"}-${index}`} className="flex items-center justify-between rounded-[18px] border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/72">
                      <span>{item.label || `Size ${index + 1}`}</span>
                      <span className="text-[#f0d7a1]">{formatPrice(item.discountPrice > 0 ? item.discountPrice : item.price || 0)} • {item.stock}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[22px] border border-white/10 bg-black/20 p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Update Sizes</p>
                <div className="mt-4 grid gap-4">
                  {sizeOptions.map((item, index) => (
                    <div key={`${item.label || "edit-size"}-${index}`} className="grid gap-3 md:grid-cols-[1fr_140px_140px_120px]">
                      <input
                        className="field-input"
                        value={item.label}
                        onChange={(event) =>
                          setSizeOptions((current) =>
                            current.map((entry, entryIndex) =>
                              entryIndex === index ? { ...entry, label: event.target.value } : entry,
                            ),
                          )
                        }
                      />
                      <input
                        type="number"
                        min="0"
                        className="field-input"
                        value={item.price}
                        onChange={(event) =>
                          setSizeOptions((current) =>
                            current.map((entry, entryIndex) =>
                              entryIndex === index ? { ...entry, price: event.target.value } : entry,
                            ),
                          )
                        }
                      />
                      <input
                        type="number"
                        min="0"
                        className="field-input"
                        value={item.discountPrice}
                        onChange={(event) =>
                          setSizeOptions((current) =>
                            current.map((entry, entryIndex) =>
                              entryIndex === index ? { ...entry, discountPrice: event.target.value } : entry,
                            ),
                          )
                        }
                      />
                      <input
                        type="number"
                        min="0"
                        className="field-input"
                        value={item.stock}
                        onChange={(event) =>
                          setSizeOptions((current) =>
                            current.map((entry, entryIndex) =>
                              entryIndex === index ? { ...entry, stock: event.target.value } : entry,
                            ),
                          )
                        }
                      />
                    </div>
                  ))}
                  <button type="button" className="admin-primary-button justify-center" onClick={() => onSaveStock(product, sizeOptions)} disabled={isSavingStock}>
                    {isSavingStock ? "Saving..." : "Save Sizes"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const { isAdmin, logout } = useAuth();
  const {
    analytics,
    adminOrders,
    adminUsers,
    products,
    homeConfig,
    refreshAdmin,
    deleteProduct,
    updateProduct,
    updateAdminOrderStatus,
    deleteAdminUser,
    getAdminUserSummary,
    saveHomeConfig,
    uploadAdminImage,
  } = useStore();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [userSummary, setUserSummary] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loadingUserId, setLoadingUserId] = useState("");
  const [isSavingStock, setIsSavingStock] = useState(false);
  const [heroSlides, setHeroSlides] = useState([]);
  const [isSavingHero, setIsSavingHero] = useState(false);
  const [legacySectionImage, setLegacySectionImage] = useState("");

  useEffect(() => {
    setHeroSlides(
      homeConfig?.heroSlides?.length
        ? homeConfig.heroSlides.map((slide) => ({
            image: slide.image || "",
            eyebrow: slide.eyebrow || "",
            title: slide.title || "",
            subtitle: slide.subtitle || "",
          }))
        : [
            {
              image: homeConfig?.heroPoster || "",
              eyebrow: "The Essence Of Legacy",
              title: homeConfig?.headline || "",
              subtitle: homeConfig?.subheading || "",
            },
          ],
    );
  }, [homeConfig]);

  useEffect(() => {
    setLegacySectionImage(homeConfig?.legacySectionImage || "");
  }, [homeConfig]);

  useEffect(() => {
    if (!isAdmin) {
      setIsLoading(false);
      return;
    }

    async function load() {
      try {
        await refreshAdmin();
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, [isAdmin, refreshAdmin]);

  const customerUsers = useMemo(() => adminUsers.filter((user) => user.role !== "admin"), [adminUsers]);
  const lowStockProducts = useMemo(
    () =>
      products.filter(
        (item) =>
          Number(item.stock) <= LOW_STOCK_THRESHOLD ||
          item.sizeOptions?.some((option) => Number(option.stock || 0) <= LOW_STOCK_THRESHOLD),
      ),
    [products],
  );

  const openUserSummary = async (userId) => {
    try {
      setLoadingUserId(userId);
      const summary = await getAdminUserSummary(userId);
      setUserSummary(summary);
    } catch (error) {
      toast.error(error.message || "Unable to load customer summary");
    } finally {
      setLoadingUserId("");
    }
  };

  const saveHeroSlides = async () => {
    try {
      setIsSavingHero(true);
      const cleanedSlides = heroSlides
        .map((slide) => ({
          image: slide.image.trim(),
          eyebrow: slide.eyebrow.trim(),
          title: slide.title.trim(),
          subtitle: slide.subtitle.trim(),
        }))
        .filter((slide) => slide.image && slide.title)
        .slice(0, 4);

      if (!cleanedSlides.length) {
        toast.error("Add at least one hero slide with image and title");
        return;
      }

      await saveHomeConfig({
        heroSlides: cleanedSlides,
        heroPosterUrl: cleanedSlides[0].image,
        heroTitle: cleanedSlides[0].title,
        heroSubtitle: cleanedSlides[0].subtitle,
      });
      toast.success("Hero slider updated");
    } catch (error) {
      toast.error(error.message || "Unable to save hero slider");
    } finally {
      setIsSavingHero(false);
    }
  };

  const saveLegacySectionImage = async () => {
    try {
      if (!legacySectionImage.trim()) {
        toast.error("Add a legacy section image first");
        return;
      }
      await saveHomeConfig({ legacySectionImage: legacySectionImage.trim() });
      toast.success("Legacy section image updated");
    } catch (error) {
      toast.error(error.message || "Unable to save legacy section image");
    }
  };

  const saveOrderFulfillment = async (orderId, status, trackingNumber) => {
    try {
      const updated = await updateAdminOrderStatus(orderId, { status, trackingNumber });
      setSelectedOrder(updated);
      toast.success("Order fulfillment updated");
    } catch (error) {
      toast.error(error.message || "Unable to update order");
    }
  };

  const downloadInvoice = (order) => {
    const invoiceWindow = window.open("", "_blank", "width=980,height=760");

    if (!invoiceWindow) {
      toast.error("Enable popups to download the invoice");
      return;
    }

    const itemRows = (order.items || [])
      .map(
        (item) => `
          <tr>
            <td>${item.name || "Perfume"}</td>
            <td>${item.sizeLabel || "-"}</td>
            <td>${item.quantity || 0}</td>
            <td>${formatPrice((item.price || 0) * (item.quantity || 0))}</td>
          </tr>
        `,
      )
      .join("");

    const customerName = order.user?.name || order.shippingAddress?.name || "Customer";
    const invoiceMarkup = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Invoice ${order._id}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #16110d; margin: 0; padding: 40px; }
            .shell { max-width: 900px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; }
            .brand { font-size: 34px; font-weight: 700; margin: 0; }
            .sub { color: #8a6528; letter-spacing: 0.24em; font-size: 11px; text-transform: uppercase; margin-top: 8px; }
            .title { font-size: 28px; margin: 0 0 8px; }
            .meta, .address, .totals { margin-top: 32px; }
            .label { color: #8a6528; letter-spacing: 0.22em; font-size: 11px; text-transform: uppercase; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; }
            th, td { text-align: left; padding: 14px 10px; border-bottom: 1px solid #ddd3c5; font-size: 14px; }
            th { color: #6f5733; font-size: 12px; text-transform: uppercase; letter-spacing: 0.18em; }
            .totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
            .total-strong { font-size: 20px; font-weight: 700; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          <div class="shell">
            <div class="header">
              <div>
                <h1 class="brand">Noir Oudh</h1>
                <div class="sub">The Essence Of Legacy</div>
              </div>
              <div>
                <h2 class="title">Invoice</h2>
                <div><strong>Order:</strong> ${order._id}</div>
                <div><strong>Date:</strong> ${new Date(order.createdAt || Date.now()).toLocaleDateString()}</div>
                <div><strong>Status:</strong> ${order.orderStatus || "processing"}</div>
                <div><strong>Payment:</strong> ${order.paymentMethod || "-"}</div>
              </div>
            </div>

            <div class="address">
              <div class="label">Billing / Shipping</div>
              <div><strong>${customerName}</strong></div>
              <div>${order.shippingAddress?.fullAddress || "-"}</div>
              <div>${order.shippingAddress?.city || ""}${order.shippingAddress?.city && order.shippingAddress?.state ? ", " : ""}${order.shippingAddress?.state || ""}</div>
              <div>${order.shippingAddress?.country || ""} ${order.shippingAddress?.zip || ""}</div>
              <div>${order.shippingAddress?.phone || ""}</div>
            </div>

            <div class="meta">
              <div class="label">Items</div>
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Size</th>
                    <th>Qty</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemRows}
                </tbody>
              </table>
            </div>

            <div class="totals">
              <div class="label">Totals</div>
              <div class="totals-row"><span>Subtotal</span><span>${formatPrice(order.subtotal || 0)}</span></div>
              <div class="totals-row"><span>Shipping</span><span>${formatPrice(order.shippingAmount || 0)}</span></div>
              <div class="totals-row"><span>Tax</span><span>${formatPrice(order.taxAmount || 0)}</span></div>
              <div class="totals-row total-strong"><span>Total</span><span>${formatPrice(order.totalAmount || 0)}</span></div>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    invoiceWindow.document.open();
    invoiceWindow.document.write(invoiceMarkup);
    invoiceWindow.document.close();
  };

  const saveProductStock = async (product, sizeOptions) => {
    const normalizedSizeOptions = sizeOptions
      .map((item) => ({
        label: item.label?.trim() || "",
        price: Number(item.price || 0),
        discountPrice: Number(item.discountPrice || 0),
        stock: Number(item.stock || 0),
      }))
      .filter((item) => item.label);

    if (
      !normalizedSizeOptions.length ||
      normalizedSizeOptions.some(
        (item) =>
          !Number.isFinite(item.stock) ||
          item.stock < 0 ||
          !Number.isFinite(item.price) ||
          item.price < 0 ||
          !Number.isFinite(item.discountPrice) ||
          item.discountPrice < 0,
      )
    ) {
      toast.error("Please enter valid size, price, discount, and stock values");
      return;
    }

    try {
      setIsSavingStock(true);
      const nextPurchaseOptions = product.purchaseOptions?.length
        ? product.purchaseOptions.map((option) =>
            option.type === (product.defaultPurchaseType || product.productType || "original")
              ? { ...option, sizeOptions: normalizedSizeOptions }
              : option,
          )
        : undefined;

      const updated = await updateProduct(product._id, {
        title: product.title || product.name,
        sku: product.sku || "",
        brand: product.brand || "",
        category: product.category || "",
        gender: product.gender || "unisex",
        description: product.description || "",
        featured: Boolean(product.featured),
        images: product.images?.length ? product.images : [product.image].filter(Boolean),
        fragranceNotes: product.fragranceNotes || [],
        purchaseOptions:
          nextPurchaseOptions ||
          [
            {
              type: product.productType || "original",
              label: product.productType === "inspired" ? "Inspired" : "Original",
              sku: product.sku || "",
              price: Number(product.price || 0),
              discountPrice: Number(product.discountPrice || 0),
              sizeOptions: normalizedSizeOptions,
            },
          ],
      });
      setSelectedProduct(updated);
      toast.success("Stock updated");
    } catch (error) {
      toast.error(error.message || "Unable to update stock");
    } finally {
      setIsSavingStock(false);
    }
  };

  return (
    <RouteGuard adminOnly>
      {isLoading ? (
        <section className="px-6 py-10">
          <StatusView title="Opening admin panel" copy="Loading products, customers, and order operations." />
        </section>
      ) : (
        <section className="admin-shell min-h-screen px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-[1600px] gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={logout} />

            <div className="space-y-6">
              <div className="admin-hero-panel">
                <p className="text-xs uppercase tracking-[0.34em] text-[#a8854d]">Dashboard</p>
                <h2 className="mt-3 font-display text-5xl text-[#18130f]">Luxury Commerce Operations</h2>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-[#3b3228]/74">
                  A calmer control room for catalog curation, customer insight, low-stock monitoring, and polished fulfillment.
                </p>
              </div>

              {activeTab === "overview" ? (
                <div className="grid gap-6 xl:grid-cols-2">
                  <div className="admin-soft-panel xl:col-span-2">
                    <div className="grid gap-4 md:grid-cols-4">
                      {[
                        { label: "Revenue", value: formatPrice(analytics?.revenue || 0), icon: FiBarChart2 },
                        { label: "Orders", value: `${analytics?.ordersCount || adminOrders.length}`, icon: FiPackage },
                        { label: "Products", value: `${analytics?.productsCount || products.length}`, icon: FiBox },
                        { label: "Customers", value: `${customerUsers.length}`, icon: FiUsers },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div key={item.label} className="admin-stat-card">
                            <div className="flex items-center justify-between gap-4">
                              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c6a15b]/18 bg-[#c6a15b]/12 text-[#8a6528]">
                                <Icon size={16} />
                              </span>
                              <p className="font-display text-4xl text-[#8a6528]">{item.value}</p>
                            </div>
                            <p className="mt-4 text-xs uppercase tracking-[0.26em] text-[#5d4a38]/70">{item.label}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="admin-soft-panel">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Catalog Health</p>
                    <h3 className="mt-3 font-display text-4xl text-[#18130f]">Low Stock</h3>
                    <div className="mt-5 space-y-3">
                      {lowStockProducts.slice(0, 5).map((product) => (
                        <div key={product._id} className="admin-row-card flex items-center justify-between p-4">
                          <span className="text-sm text-[#30271f]">{product.name}</span>
                          <span className="text-sm text-[#8a6528]">{product.stock} left</span>
                        </div>
                      ))}
                      {!lowStockProducts.length ? <p className="text-sm text-[#3b3228]/65">No low stock products right now.</p> : null}
                    </div>
                  </div>

                  <div className="admin-soft-panel">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Quick Actions</p>
                    <h3 className="mt-3 font-display text-4xl text-[#18130f]">Admin Flow</h3>
                    <div className="mt-5 grid gap-3">
                      <Link to="/admin/products/new" className="admin-primary-button justify-center">
                        Create Product
                      </Link>
                      <button type="button" className="admin-secondary-button justify-center" onClick={() => setActiveTab("orders")}>
                        Manage Orders
                      </button>
                    </div>
                  </div>

                </div>
              ) : null}

              {activeTab === "images" ? (
                <div className="grid gap-6">
                  <div className="admin-soft-panel">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Homepage Hero</p>
                    <h3 className="mt-3 font-display text-4xl text-[#18130f]">Hero Slider Images</h3>
                    <p className="mt-3 text-sm leading-7 text-[#3b3228]/70">
                      Add up to 4 hero slides. The homepage slider rotates automatically and users can also switch slides manually.
                    </p>
                    <div className="mt-6 space-y-4">
                      {heroSlides.map((slide, index) => (
                        <div key={`hero-slide-${index}`} className="admin-row-card grid gap-4 md:grid-cols-[1.2fr_1fr]">
                          <div className="space-y-3">
                            <input
                              className="field-input"
                              placeholder="Eyebrow"
                              value={slide.eyebrow}
                              onChange={(event) =>
                                setHeroSlides((current) =>
                                  current.map((item, itemIndex) => (itemIndex === index ? { ...item, eyebrow: event.target.value } : item)),
                                )
                              }
                            />
                            <input
                              className="field-input"
                              placeholder="Title"
                              value={slide.title}
                              onChange={(event) =>
                                setHeroSlides((current) =>
                                  current.map((item, itemIndex) => (itemIndex === index ? { ...item, title: event.target.value } : item)),
                                )
                              }
                            />
                            <textarea
                              rows="3"
                              className="field-input"
                              placeholder="Subtitle"
                              value={slide.subtitle}
                              onChange={(event) =>
                                setHeroSlides((current) =>
                                  current.map((item, itemIndex) => (itemIndex === index ? { ...item, subtitle: event.target.value } : item)),
                                )
                              }
                            />
                          </div>
                          <div className="space-y-3">
                            <input
                              className="field-input"
                              placeholder="Image URL"
                              value={slide.image}
                              onChange={(event) =>
                                setHeroSlides((current) =>
                                  current.map((item, itemIndex) => (itemIndex === index ? { ...item, image: event.target.value } : item)),
                                )
                              }
                            />
                            <div className="flex flex-wrap gap-3">
                              <label className="admin-action-chip cursor-pointer">
                                <FiImage size={14} />
                                <span className="ml-2">Upload</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (event) => {
                                    const file = event.target.files?.[0];
                                    if (!file) return;
                                    try {
                                      const uploaded = await uploadAdminImage(file);
                                      setHeroSlides((current) =>
                                        current.map((item, itemIndex) => (itemIndex === index ? { ...item, image: uploaded.path } : item)),
                                      );
                                      toast.success("Hero image uploaded");
                                    } catch (error) {
                                      toast.error(error.message || "Unable to upload hero image");
                                    }
                                  }}
                                />
                              </label>
                              <button
                                type="button"
                                className="admin-action-chip"
                                onClick={() =>
                                  setHeroSlides((current) =>
                                    current.length > 1 ? current.filter((_, itemIndex) => itemIndex !== index) : current,
                                  )
                                }
                              >
                                Remove
                              </button>
                            </div>
                            {slide.image ? <img src={slide.image} alt={slide.title || `Hero slide ${index + 1}`} className="h-40 w-full object-cover" /> : null}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        className="admin-secondary-button"
                        disabled={heroSlides.length >= 4}
                        onClick={() =>
                          setHeroSlides((current) =>
                            current.length >= 4 ? current : [...current, { image: "", eyebrow: "", title: "", subtitle: "" }],
                          )
                        }
                      >
                        {heroSlides.length >= 4 ? "Max 4 Slides" : "Add Slide"}
                      </button>
                      <button type="button" className="admin-primary-button" onClick={saveHeroSlides} disabled={isSavingHero}>
                        {isSavingHero ? "Saving..." : "Save Hero Slider"}
                      </button>
                    </div>
                  </div>

                  <div className="admin-soft-panel">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Join The Legacy Section</p>
                    <h3 className="mt-3 font-display text-4xl text-[#18130f]">Background Image</h3>
                    <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto]">
                      <input
                        className="field-input"
                        placeholder="Background image URL"
                        value={legacySectionImage}
                        onChange={(event) => setLegacySectionImage(event.target.value)}
                      />
                      <label className="admin-action-chip cursor-pointer justify-center">
                        <FiImage size={14} />
                        <span className="ml-2">Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (event) => {
                            const file = event.target.files?.[0];
                            if (!file) return;
                            try {
                              const uploaded = await uploadAdminImage(file);
                              setLegacySectionImage(uploaded.path);
                              toast.success("Background image uploaded");
                            } catch (error) {
                              toast.error(error.message || "Unable to upload background image");
                            }
                          }}
                        />
                      </label>
                    </div>
                    {legacySectionImage ? (
                      <img
                        src={legacySectionImage}
                        alt="Legacy section preview"
                        className="mt-4 h-48 w-full object-cover"
                      />
                    ) : null}
                    <div className="mt-5">
                      <button type="button" className="admin-primary-button" onClick={saveLegacySectionImage}>
                        Save Background Image
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}

              {activeTab === "products" ? (
                <div className="admin-soft-panel">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Products</p>
                      <h3 className="mt-2 font-display text-4xl text-[#18130f]">Catalog List</h3>
                    </div>
                    <Link to="/admin/products/new" className="admin-primary-button justify-center">
                      Create Product
                    </Link>
                  </div>

                  <div className="space-y-4">
                    {products.map((item) => (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => setSelectedProduct(item)}
                        className="admin-row-card grid w-full gap-4 p-4 text-left lg:grid-cols-[96px_1fr_auto]"
                      >
                        <img src={item.image} alt={item.name} className="h-24 w-24 rounded-[18px] object-cover" />
                        <div>
                          <h4 className="font-display text-3xl text-[#18130f]">{item.name}</h4>
                          <p className="mt-2 text-sm text-[#3b3228]/68">
                            {item.brand} • {item.sku || "No SKU"} • {item.category}
                          </p>
                          <p className="mt-2 text-sm text-[#8a6528]">{formatPrice(item.price)}</p>
                          <p className="mt-2 text-xs uppercase tracking-[0.22em] text-[#3b3228]/52">Click card to view sales and stock</p>
                        </div>
                        <div className="flex gap-3">
                          <Link
                            to={`/admin/products/${item._id}/edit`}
                            onClick={(event) => event.stopPropagation()}
                            className="admin-action-chip"
                          >
                            <FiEdit3 size={14} />
                            <span className="ml-2">Edit</span>
                          </Link>
                          <button
                            type="button"
                            className="admin-danger-button"
                            onClick={async (event) => {
                              event.stopPropagation();
                              try {
                                await deleteProduct(item._id);
                                toast.success("Product deleted");
                              } catch (error) {
                                toast.error(error.message || "Unable to delete product");
                              }
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {activeTab === "users" ? (
                <div className="admin-soft-panel">
                  <div className="mb-5">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Customers</p>
                    <h3 className="mt-2 font-display text-4xl text-[#18130f]">Manage Customers</h3>
                  </div>
                  <div className="space-y-4">
                    {customerUsers.map((user) => (
                      <div key={user._id} className="admin-row-card grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
                        <div>
                          <h4 className="font-display text-3xl text-[#18130f]">{user.name}</h4>
                          <p className="mt-2 text-sm text-[#3b3228]/68">{user.email}</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            className="admin-action-chip"
                            onClick={() => openUserSummary(user._id)}
                          >
                            {loadingUserId === user._id ? "Loading..." : "View Orders"}
                          </button>
                          <button
                            type="button"
                            className="admin-danger-button"
                            onClick={async () => {
                              try {
                                await deleteAdminUser(user._id);
                                toast.success("Customer deleted");
                              } catch (error) {
                                toast.error(error.message || "Unable to delete customer");
                              }
                            }}
                          >
                            Remove Customer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {activeTab === "orders" ? (
                <div className="admin-soft-panel">
                  <div className="mb-5">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Orders</p>
                    <h3 className="mt-2 font-display text-4xl text-[#18130f]">Order Management</h3>
                  </div>
                  <div className="space-y-4">
                    {adminOrders.map((order) => (
                      <div
                        key={order._id}
                        className="admin-row-card grid cursor-pointer gap-4 lg:grid-cols-[1fr_auto] lg:items-center"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-[#a8854d]">{order._id}</p>
                          <h4 className="mt-2 font-display text-3xl text-[#18130f]">{order.user?.name || order.shippingAddress?.name}</h4>
                          <p className="mt-2 text-sm text-[#3b3228]/68">
                            {formatPrice(order.totalAmount || 0)} • {order.orderStatus}
                          </p>
                          {order.trackingNumber ? <p className="mt-2 text-xs uppercase tracking-[0.22em] text-[#3b3228]/52">Tracking: {order.trackingNumber}</p> : null}
                        </div>
                        <button
                          type="button"
                          className="admin-primary-button h-12 px-5 text-xs"
                          onClick={(event) => {
                            event.stopPropagation();
                            downloadInvoice(order);
                          }}
                        >
                          Invoice
                          <FiArrowRight className="ml-2" size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <UserOrdersModal summary={userSummary} onClose={() => setUserSummary(null)} />
          <ProductInsightsModal
            product={selectedProduct}
            adminOrders={adminOrders}
            onClose={() => setSelectedProduct(null)}
            onSaveStock={saveProductStock}
            isSavingStock={isSavingStock}
          />
          <InvoiceModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onSaveTracking={saveOrderFulfillment} />
        </section>
      )}
    </RouteGuard>
  );
}
