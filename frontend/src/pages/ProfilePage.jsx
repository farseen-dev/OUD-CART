import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { toast } from "react-hot-toast";
import {
  FiClock,
  FiCreditCard,
  FiDownload,
  FiEdit3,
  FiHeart,
  FiHome,
  FiLogOut,
  FiMapPin,
  FiPackage,
  FiPlus,
  FiSave,
  FiSettings,
  FiStar,
  FiTrash2,
  FiTruck,
  FiUser,
} from "react-icons/fi";
import { ProductCard } from "../components/common/ProductCard";
import { RouteGuard } from "../components/common/RouteGuard";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";
import { api, extractErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

const tabs = [
  { id: "dashboard", label: "Overview", icon: FiHome },
  { id: "orders", label: "Orders", icon: FiPackage },
  { id: "wishlist", label: "Wishlist", icon: FiHeart },
  { id: "addresses", label: "Addresses", icon: FiMapPin },
  { id: "profile", label: "Profile", icon: FiSettings },
];

const emptyAddress = {
  name: "",
  phone: "",
  fullAddress: "",
  city: "",
  state: "",
  zip: "",
  country: "",
  isDefault: false,
};

const statusSteps = ["pending", "confirmed", "processing", "shipped", "delivered"];
const cancellableStatuses = ["pending", "confirmed", "processing"];
const returnableStatuses = ["delivered"];

function getStatusIndex(status = "") {
  const index = statusSteps.indexOf(String(status).toLowerCase());
  return index === -1 ? 0 : index;
}

function normalizeOrderStatus(status = "") {
  return String(status || "").toLowerCase();
}

function formatStatusLabel(status = "") {
  const value = String(status || "").trim();
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : "Pending";
}

function formatDate(value) {
  if (!value) {
    return "Recently";
  }

  try {
    return new Date(value).toLocaleDateString();
  } catch (_error) {
    return "Recently";
  }
}

function AddressCard({ address, onEdit, onDelete, onSetDefault }) {
  return (
    <div className="rounded-[22px] border border-white/8 bg-white/[0.03] p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-white">{address.name}</p>
            {address.isDefault ? (
              <span className="rounded-full border border-[#c6a15b]/30 bg-[#c6a15b]/12 px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-[#f0d7a1]">
                Default
              </span>
            ) : null}
          </div>
          <div className="mt-3 text-sm leading-7 text-white/62">
            <p>{address.fullAddress}</p>
            <p>
              {[address.city, address.state, address.zip].filter(Boolean).join(", ")}
            </p>
            <p>{address.country}</p>
            <p>{address.phone}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {!address.isDefault ? (
            <button type="button" className="ghost-button px-4 py-2 text-[10px]" onClick={() => onSetDefault(address)}>
              <FiStar size={14} />
              <span>Set default</span>
            </button>
          ) : null}
          <button type="button" className="ghost-button px-4 py-2 text-[10px]" onClick={() => onEdit(address)}>
            <FiEdit3 size={14} />
            <span>Edit</span>
          </button>
          <button type="button" className="ghost-button px-4 py-2 text-[10px]" onClick={() => onDelete(address._id)}>
            <FiTrash2 size={14} />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function OrderCard({ order, onDownloadInvoice, onCancelOrder, onReturnOrder, isBusy }) {
  const currentStep = getStatusIndex(order.orderStatus || order.status);
  const orderStatus = normalizeOrderStatus(order.orderStatus || order.status);

  return (
    <div className="rounded-[22px] border border-white/8 bg-white/[0.03] p-5">
      <div className="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">{order._id}</p>
              <h3 className="mt-2 font-display text-2xl text-[#fff7eb]">Order tracking</h3>
              <p className="mt-2 text-sm text-white/55">
                {formatDate(order.createdAt)} - {order.items?.length || 0} items - {order.paymentMethod || "Razorpay"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xl text-[#f0d7a1]">{formatPrice(order.totalAmount || order.total || 0)}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.22em] text-white/55">{formatStatusLabel(order.orderStatus || order.status)}</p>
              {order.trackingNumber ? <p className="mt-2 text-xs text-[#c6a15b]">Tracking: {order.trackingNumber}</p> : null}
              {order.refundStatus && order.refundStatus !== "none" ? (
                <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/45">
                  Refund: {formatStatusLabel(order.refundStatus)}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-5">
            {statusSteps.map((step, index) => {
              const active = index <= currentStep && (order.orderStatus || order.status) !== "cancelled";
              return (
                <div
                  key={step}
                  className={`rounded-[18px] border px-4 py-3 text-center text-[10px] uppercase tracking-[0.24em] ${
                    active
                      ? "border-[#c6a15b]/35 bg-[#c6a15b]/12 text-[#f0d7a1]"
                      : "border-white/10 bg-white/[0.03] text-white/38"
                  }`}
                >
                  {step}
                </div>
              );
            })}
          </div>

          <div className="mt-5 space-y-2 text-sm text-white/60">
            {(order.items || []).map((item, index) => (
              <p key={`${order._id}-${item.product || item.name}-${index}`}>
                {[`${item.name} x${item.quantity}`, item.purchaseLabel, item.sizeLabel].filter(Boolean).join(" - ")}
              </p>
            ))}
          </div>

          <div className="mt-5 text-sm leading-7 text-white/55">
            <p>{order.shippingAddress?.name}</p>
            <p>{order.shippingAddress?.fullAddress}</p>
            <p>{[order.shippingAddress?.city, order.shippingAddress?.state, order.shippingAddress?.zip].filter(Boolean).join(", ")}</p>
            <p>{order.shippingAddress?.country}</p>
          </div>
        </div>

        <div className="rounded-[20px] border border-white/8 bg-black/15 p-5">
          <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Order summary</p>
          <div className="mt-5 space-y-3 text-sm text-white/62">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal || order.totalAmount || order.total || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Shipping</span>
              <span>{formatPrice(order.shippingAmount || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Discounts</span>
              <span>- {formatPrice(order.discountAmount || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Taxes</span>
              <span>{formatPrice(order.taxAmount || 0)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-white">
              <span>Final amount</span>
              <span className="text-[#f0d7a1]">{formatPrice(order.totalAmount || order.total || 0)}</span>
            </div>
          </div>

          <div className="mt-5 grid gap-3">
            <button type="button" className="gold-button justify-center" onClick={() => onDownloadInvoice(order)}>
              <FiDownload size={15} />
              <span className="ml-2">Download invoice</span>
            </button>
            <div className="flex flex-wrap gap-3">
              {cancellableStatuses.includes(orderStatus) ? (
                <button
                  type="button"
                  className="ghost-button px-4 py-3 text-[10px] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isBusy}
                  onClick={() => onCancelOrder(order._id)}
                >
                  <span>{isBusy ? "Cancelling..." : "Cancel order"}</span>
                </button>
              ) : null}
              {returnableStatuses.includes(orderStatus) ? (
                <button
                  type="button"
                  className="ghost-button px-4 py-3 text-[10px] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isBusy}
                  onClick={() => onReturnOrder(order._id)}
                >
                  <span>{isBusy ? "Submitting..." : "Request return"}</span>
                </button>
              ) : null}
            </div>
            {order.trackingNumber ? (
              <div className="rounded-[18px] border border-white/10 bg-white/[0.04] px-4 py-3 text-xs uppercase tracking-[0.22em] text-white/62">
                Track order: {order.trackingNumber}
              </div>
            ) : (
              <div className="rounded-[18px] border border-white/10 bg-white/[0.04] px-4 py-3 text-xs uppercase tracking-[0.22em] text-white/45">
                Tracking will appear after dispatch
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { orders, wishlist, cart, products, cancelMyOrder, returnMyOrder } = useStore();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [addresses, setAddresses] = useState([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState("");
  const [editingAddressId, setEditingAddressId] = useState("");
  const [addressForm, setAddressForm] = useState(emptyAddress);

  useEffect(() => {
    setProfileForm({
      name: user?.name || "",
      phone: user?.phone || "",
    });
  }, [user]);

  useEffect(() => {
    async function loadAddresses() {
      if (!user) {
        setAddresses([]);
        setIsLoadingAddresses(false);
        return;
      }

      try {
        setIsLoadingAddresses(true);
        const { data } = await api.get("/addresses");
        setAddresses(data.addresses || []);
      } catch (error) {
        setAddresses([]);
        toast.error(extractErrorMessage(error, "Unable to load saved addresses"));
      } finally {
        setIsLoadingAddresses(false);
      }
    }

    loadAddresses();
  }, [user]);

  const wishlistItems = useMemo(
    () => products.filter((product) => wishlist.includes(product._id)),
    [products, wishlist],
  );

  const handleCancelOrder = async (orderId) => {
    try {
      setActiveOrderId(orderId);
      await cancelMyOrder(orderId);
      toast.success("Order cancelled");
    } catch (error) {
      toast.error(error.message || "Unable to cancel order");
    } finally {
      setActiveOrderId("");
    }
  };

  const handleReturnOrder = async (orderId) => {
    try {
      setActiveOrderId(orderId);
      await returnMyOrder(orderId);
      toast.success("Return request submitted");
    } catch (error) {
      toast.error(error.message || "Unable to request return");
    } finally {
      setActiveOrderId("");
    }
  };

  const totalSpend = useMemo(
    () => orders.reduce((sum, order) => sum + Number(order.totalAmount || order.total || 0), 0),
    [orders],
  );

  const activeOrders = useMemo(
    () => orders.filter((order) => !["delivered", "cancelled"].includes(String(order.orderStatus || order.status).toLowerCase())),
    [orders],
  );

  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);

  const resetAddressForm = () => {
    setEditingAddressId("");
    setAddressForm(emptyAddress);
  };

  const handleSaveAddress = async (event) => {
    event.preventDefault();

    try {
      setIsSavingAddress(true);

      if (editingAddressId) {
        const { data } = await api.put(`/addresses/${editingAddressId}`, addressForm);
        setAddresses((current) =>
          current.map((item) => (item._id === editingAddressId ? data.address : item)).sort((a, b) => Number(b.isDefault) - Number(a.isDefault)),
        );
        toast.success("Address updated");
      } else {
        const { data } = await api.post("/addresses", addressForm);
        setAddresses((current) => [data.address, ...current].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)));
        toast.success("Address saved");
      }

      resetAddressForm();
    } catch (error) {
      toast.error(extractErrorMessage(error, "Unable to save address"));
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleEditAddress = (address) => {
    setEditingAddressId(address._id);
    setAddressForm({
      name: address.name || "",
      phone: address.phone || "",
      fullAddress: address.fullAddress || "",
      city: address.city || "",
      state: address.state || "",
      zip: address.zip || "",
      country: address.country || "",
      isDefault: Boolean(address.isDefault),
    });
    setActiveTab("addresses");
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await api.delete(`/addresses/${addressId}`);
      setAddresses((current) => current.filter((item) => item._id !== addressId));
      if (editingAddressId === addressId) {
        resetAddressForm();
      }
      toast.success("Address deleted");
    } catch (error) {
      toast.error(extractErrorMessage(error, "Unable to delete address"));
    }
  };

  const handleSetDefault = async (address) => {
    try {
      const { data } = await api.put(`/addresses/${address._id}`, { ...address, isDefault: true });
      setAddresses((current) =>
        current
          .map((item) => ({ ...item, isDefault: item._id === address._id }))
          .map((item) => (item._id === address._id ? data.address : item))
          .sort((a, b) => Number(b.isDefault) - Number(a.isDefault)),
      );
      toast.success("Default address updated");
    } catch (error) {
      toast.error(extractErrorMessage(error, "Unable to update default address"));
    }
  };

  const handleDownloadInvoice = (order) => {
    const invoiceWindow = window.open("", "_blank", "width=960,height=760");

    if (!invoiceWindow) {
      toast.error("Enable popups to download the invoice");
      return;
    }

    const rows = (order.items || [])
      .map(
        (item) => `
          <tr>
            <td style="padding:12px;border-bottom:1px solid #e7dcc9;">${item.name || "-"}</td>
            <td style="padding:12px;border-bottom:1px solid #e7dcc9;">${item.purchaseLabel || "-"}</td>
            <td style="padding:12px;border-bottom:1px solid #e7dcc9;">${item.sizeLabel || "-"}</td>
            <td style="padding:12px;border-bottom:1px solid #e7dcc9;text-align:center;">${item.quantity || 0}</td>
            <td style="padding:12px;border-bottom:1px solid #e7dcc9;text-align:right;">${formatPrice(item.price || 0)}</td>
          </tr>
        `,
      )
      .join("");

    const markup = `
      <!doctype html>
      <html>
        <head>
          <title>Invoice ${order._id}</title>
          <style>
            body { font-family: Georgia, serif; background: #f6f1e8; color: #22170f; padding: 40px; }
            .card { background: #fffaf2; border: 1px solid #dbc6a3; padding: 32px; }
            .top { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 28px; }
            .muted { color: #6d5b4b; font-size: 12px; text-transform: uppercase; letter-spacing: 0.22em; }
            h1 { margin: 8px 0 0; font-size: 40px; }
            h2 { margin: 0 0 10px; font-size: 22px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { text-align: left; padding: 12px; background: #efe2ca; font-size: 12px; text-transform: uppercase; letter-spacing: 0.18em; }
            .totals { margin-top: 20px; margin-left: auto; max-width: 320px; }
            .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e7dcc9; }
          </style>
        </head>
        <body onload="window.print()">
          <div class="card">
            <div class="top">
              <div>
                <div class="muted">Noir Oudh</div>
                <h1>Invoice</h1>
                <p>Order ID: ${order._id}</p>
                <p>Date: ${formatDate(order.createdAt)}</p>
              </div>
              <div>
                <h2>Shipping</h2>
                <p>${order.shippingAddress?.name || "-"}</p>
                <p>${order.shippingAddress?.fullAddress || "-"}</p>
                <p>${[order.shippingAddress?.city, order.shippingAddress?.state, order.shippingAddress?.zip].filter(Boolean).join(", ")}</p>
                <p>${order.shippingAddress?.country || ""}</p>
                <p>${order.shippingAddress?.phone || ""}</p>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Collection</th>
                  <th>Size</th>
                  <th>Qty</th>
                  <th style="text-align:right;">Price</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
            <div class="totals">
              <div class="row"><span>Subtotal</span><span>${formatPrice(order.subtotal || order.totalAmount || order.total || 0)}</span></div>
              <div class="row"><span>Shipping</span><span>${formatPrice(order.shippingAmount || 0)}</span></div>
              <div class="row"><span>Discounts</span><span>- ${formatPrice(order.discountAmount || 0)}</span></div>
              <div class="row"><span>Taxes</span><span>${formatPrice(order.taxAmount || 0)}</span></div>
              <div class="row" style="font-weight:700;"><span>Final amount</span><span>${formatPrice(order.totalAmount || order.total || 0)}</span></div>
            </div>
          </div>
        </body>
      </html>
    `;

    invoiceWindow.document.open();
    invoiceWindow.document.write(markup);
    invoiceWindow.document.close();
  };

  return (
    <RouteGuard>
      <section className="page-shell py-12">
        <div className="mx-auto max-w-[1320px]">
          <div className="border-b border-white/8 pb-8">
            <p className="text-[11px] uppercase tracking-[0.32em] text-[#c79d63]">Account</p>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
              <div>
                <h1 className="font-display text-4xl text-[#fff7eb] sm:text-5xl">{user?.name || "Profile"}</h1>
                <p className="mt-3 text-sm text-white/58">{user?.email}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: "Orders", value: `${orders.length}`, icon: FiPackage },
                  { label: "Wishlist", value: `${wishlistItems.length}`, icon: FiHeart },
                  { label: "Spend", value: formatPrice(totalSpend), icon: FiCreditCard },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="rounded-[18px] border border-white/8 bg-white/[0.03] px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1]">
                          <Icon size={15} />
                        </span>
                        <div>
                          <p className="text-sm text-[#f0d7a1]">{item.value}</p>
                          <p className="text-[10px] uppercase tracking-[0.22em] text-white/42">{item.label}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-8 xl:grid-cols-[260px_minmax(0,1fr)]">
            <aside className="rounded-[24px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))] p-5">
              <div className="border-b border-white/8 pb-5">
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#c79d63]">Membership</p>
                <div className="mt-4 flex items-center gap-3 rounded-[18px] border border-white/8 bg-black/20 p-4 text-sm text-white/65">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1]">
                    <FiTruck size={17} />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Active orders</p>
                  <p className="mt-1">{activeOrders.length} deliveries in motion</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex w-full items-center gap-3 rounded-[16px] border px-4 py-3 text-left text-sm transition ${
                        active
                          ? "border-[#c6a15b]/35 bg-[#c6a15b]/10 text-[#f0d7a1]"
                          : "border-white/8 bg-transparent text-white/68 hover:border-white/14 hover:text-white"
                      }`}
                    >
                      <Icon size={15} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <button type="button" onClick={logout} className="ghost-button mt-6 w-full justify-center">
                <FiLogOut size={16} />
                <span className="ml-2">Logout</span>
              </button>
            </aside>

            <div className="space-y-6">
            {activeTab === "dashboard" ? (
              <>
                <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Overview</p>
                      <h3 className="mt-2 font-display text-3xl">A minimal account summary.</h3>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.24em] text-white/60">
                      <FiClock size={14} />
                      Member since {user?.createdAt ? new Date(user.createdAt).getFullYear() : "2024"}
                    </span>
                  </div>
                  <div className="mt-6 grid gap-3 md:grid-cols-4">
                    {[
                      { label: "Current cart", value: `${cart.length} items` },
                      { label: "Order history", value: `${orders.length}` },
                      { label: "Track orders", value: `${activeOrders.length}` },
                      { label: "Saved addresses", value: `${addresses.length}` },
                    ].map((item) => (
                      <div key={item.label} className="rounded-[18px] border border-white/8 bg-black/15 p-4">
                        <p className="text-xs uppercase tracking-[0.24em] text-white/45">{item.label}</p>
                        <p className="mt-2 font-display text-2xl text-[#f0d7a1]">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                  <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Track orders</p>
                        <h3 className="mt-2 font-display text-3xl">Recent orders</h3>
                      </div>
                      <button type="button" className="ghost-button px-4 py-2 text-[10px]" onClick={() => setActiveTab("orders")}>
                        <FiPackage size={14} />
                        <span>View all</span>
                      </button>
                    </div>
                    <div className="mt-6 space-y-4">
                      {recentOrders.map((order) => (
                        <div key={order._id} className="rounded-[18px] border border-white/8 bg-black/15 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">{order._id}</p>
                              <p className="mt-2 text-sm text-white/60">{order.orderStatus || order.status}</p>
                              {order.trackingNumber ? <p className="mt-1 text-xs text-[#c6a15b]">{order.trackingNumber}</p> : null}
                            </div>
                            <button type="button" className="ghost-button px-4 py-2 text-[10px]" onClick={() => handleDownloadInvoice(order)}>
                              <FiDownload size={14} />
                              <span>Invoice</span>
                            </button>
                          </div>
                        </div>
                      ))}
                      {!recentOrders.length ? <p className="text-sm text-white/55">No orders yet. Your first purchase will appear here.</p> : null}
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Wishlist</p>
                        <h3 className="mt-2 font-display text-3xl">Saved perfumes</h3>
                      </div>
                      <button type="button" className="ghost-button px-4 py-2 text-[10px]" onClick={() => setActiveTab("wishlist")}>
                        <FiHeart size={14} />
                        <span>Open wishlist</span>
                      </button>
                    </div>
                    <div className="mt-6 space-y-4">
                      {wishlistItems.slice(0, 3).map((product) => (
                        <div key={product._id} className="rounded-[18px] border border-white/8 bg-black/15 p-4">
                          <div className="flex items-center gap-4">
                            <img src={product.image} alt={product.name} className="h-20 w-20 rounded-[18px] object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-2xl text-[#fff7eb]">{product.name}</p>
                              <p className="mt-1 text-xs uppercase tracking-[0.22em] text-white/45">{product.category}</p>
                              <p className="mt-3 text-sm text-[#f0d7a1]">{formatPrice(product.discountPrice || product.price)}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {!wishlistItems.length ? <p className="text-sm text-white/55">No saved perfumes yet. Add a few from the shop to build your shortlist.</p> : null}
                    </div>
                  </div>
                </div>
              </>
            ) : null}

            {activeTab === "orders" ? (
              <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Order history</p>
                    <h3 className="mt-2 font-display text-3xl">Track orders and invoices.</h3>
                  </div>
                </div>
                <div className="mt-6 space-y-4">
                  {orders.map((order) => (
                    <OrderCard
                      key={order._id}
                      order={order}
                      onDownloadInvoice={handleDownloadInvoice}
                      onCancelOrder={handleCancelOrder}
                      onReturnOrder={handleReturnOrder}
                      isBusy={activeOrderId === order._id}
                    />
                  ))}
                  {!orders.length ? (
                    <div className="rounded-[24px] border border-white/10 bg-black/20 p-8 text-center">
                      <p className="font-display text-3xl text-[#fff7eb]">No orders yet</p>
                      <p className="mt-3 text-sm text-white/55">Your order history and tracking timeline will appear here after checkout.</p>
                      <Link to="/shop" className="gold-button mt-6">
                        Start shopping
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {activeTab === "wishlist" ? (
              <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Wishlist</p>
                    <h3 className="mt-2 font-display text-3xl">Saved perfumes for later.</h3>
                  </div>
                  <Link to="/wishlist" className="ghost-button px-4 py-2 text-[10px]">
                    <FiHeart size={14} />
                    <span>Open full page</span>
                  </Link>
                </div>
                {wishlistItems.length ? (
                  <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {wishlistItems.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 rounded-[24px] border border-white/10 bg-black/20 p-8 text-center">
                    <p className="font-display text-3xl text-[#fff7eb]">Your wishlist is empty</p>
                    <p className="mt-3 text-sm text-white/55">Save perfumes from the catalog and they will appear here.</p>
                    <Link to="/shop" className="gold-button mt-6">
                      Explore shop
                    </Link>
                  </div>
                )}
              </div>
            ) : null}

            {activeTab === "addresses" ? (
              <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Saved addresses</p>
                    <h3 className="mt-2 font-display text-3xl">Manage delivery destinations.</h3>
                  </div>
                  <button type="button" className="ghost-button px-4 py-2 text-[10px]" onClick={resetAddressForm}>
                    <FiPlus size={14} />
                    <span>New address</span>
                  </button>
                </div>

                <form className="mt-6 grid gap-4" onSubmit={handleSaveAddress}>
                  <div className="grid gap-4 md:grid-cols-2">
                    <input
                      className="field-input"
                      value={addressForm.name}
                      onChange={(event) => setAddressForm((current) => ({ ...current, name: event.target.value }))}
                      placeholder="Full name"
                      required
                    />
                    <input
                      className="field-input"
                      value={addressForm.phone}
                      onChange={(event) => setAddressForm((current) => ({ ...current, phone: event.target.value }))}
                      placeholder="Phone number"
                      required
                    />
                  </div>
                  <input
                    className="field-input"
                    value={addressForm.fullAddress}
                    onChange={(event) => setAddressForm((current) => ({ ...current, fullAddress: event.target.value }))}
                    placeholder="Street address"
                    required
                  />
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <input
                      className="field-input"
                      value={addressForm.city}
                      onChange={(event) => setAddressForm((current) => ({ ...current, city: event.target.value }))}
                      placeholder="City"
                      required
                    />
                    <input
                      className="field-input"
                      value={addressForm.state}
                      onChange={(event) => setAddressForm((current) => ({ ...current, state: event.target.value }))}
                      placeholder="State"
                      required
                    />
                    <input
                      className="field-input"
                      value={addressForm.zip}
                      onChange={(event) => setAddressForm((current) => ({ ...current, zip: event.target.value }))}
                      placeholder="ZIP code"
                      required
                    />
                    <input
                      className="field-input"
                      value={addressForm.country}
                      onChange={(event) => setAddressForm((current) => ({ ...current, country: event.target.value }))}
                      placeholder="Country"
                      required
                    />
                  </div>
                  <label className="inline-flex items-center gap-3 text-sm text-white/65">
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(event) => setAddressForm((current) => ({ ...current, isDefault: event.target.checked }))}
                    />
                    <span>Make this the default address</span>
                  </label>
                  <div className="flex flex-wrap gap-3">
                    <button type="submit" className="gold-button" disabled={isSavingAddress}>
                      <FiSave size={15} />
                      <span className="ml-2">{editingAddressId ? "Update address" : "Save address"}</span>
                    </button>
                    {editingAddressId ? (
                      <button type="button" className="ghost-button" onClick={resetAddressForm}>
                        Cancel edit
                      </button>
                    ) : null}
                  </div>
                </form>

                <div className="mt-8 space-y-4">
                  {isLoadingAddresses ? <p className="text-sm text-white/55">Loading saved addresses...</p> : null}
                  {!isLoadingAddresses && !addresses.length ? (
                    <div className="rounded-[24px] border border-white/10 bg-black/20 p-8 text-center">
                      <p className="font-display text-3xl text-[#fff7eb]">No saved addresses yet</p>
                      <p className="mt-3 text-sm text-white/55">Add delivery details here to speed up future checkouts.</p>
                    </div>
                  ) : null}
                  {addresses.map((address) => (
                    <AddressCard
                      key={address._id}
                      address={address}
                      onEdit={handleEditAddress}
                      onDelete={handleDeleteAddress}
                      onSetDefault={handleSetDefault}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {activeTab === "profile" ? (
              <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Profile management</p>
                  <h3 className="mt-2 font-display text-3xl">Update your account details.</h3>
                </div>
                <form
                  className="mt-6 grid gap-4"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    try {
                      await updateProfile(profileForm);
                      toast.success("Profile updated");
                    } catch (error) {
                      toast.error(error.message);
                    }
                  }}
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    <input
                      className="field-input"
                      value={profileForm.name}
                      onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))}
                      placeholder="Full name"
                    />
                    <input
                      className="field-input"
                      value={profileForm.phone}
                      onChange={(event) => setProfileForm((current) => ({ ...current, phone: event.target.value }))}
                      placeholder="Phone number"
                    />
                  </div>
                  <input className="field-input" value={user?.email || ""} disabled />
                  <div className="grid gap-4 md:grid-cols-3">
                    {[
                      { label: "Order history", value: `${orders.length} orders` },
                      { label: "Saved addresses", value: `${addresses.length} saved` },
                      { label: "Wishlist", value: `${wishlistItems.length} items` },
                    ].map((item) => (
                      <div key={item.label} className="rounded-[18px] border border-white/8 bg-black/15 p-4">
                        <p className="text-xs uppercase tracking-[0.24em] text-white/45">{item.label}</p>
                        <p className="mt-2 font-display text-2xl text-[#f0d7a1]">{item.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button type="submit" className="gold-button">
                      <FiUser size={15} />
                      <span className="ml-2">Save profile</span>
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
        </div>
      </section>
    </RouteGuard>
  );
}
