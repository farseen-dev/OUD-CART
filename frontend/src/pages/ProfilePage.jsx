import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "react-hot-toast";
import {
  FiChevronLeft,
  FiClock,
  FiCreditCard,
  FiDownload,
  FiEdit3,
  FiHeart,
  FiMapPin,
  FiPackage,
  FiPlus,
  FiSave,
  FiStar,
  FiTrash2,
} from "react-icons/fi";
import { ProductCard } from "../components/common/ProductCard";
import { RouteGuard } from "../components/common/RouteGuard";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";
import { api, extractErrorMessage } from "../services/api";
import { downloadInvoiceDocument } from "../utils/invoiceDownload";
import { formatPrice } from "../utils/format";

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

function SectionHeader({ eyebrow, title, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">{eyebrow}</p>
        <h3 className="mt-2 font-display text-3xl">{title}</h3>
      </div>
      {action ? <div className="flex flex-wrap items-center gap-3">{action}</div> : null}
    </div>
  );
}

export function ProfilePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, wishlist, cart, products, cancelMyOrder, returnMyOrder } = useStore();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [addresses, setAddresses] = useState([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState("");
  const [editingAddressId, setEditingAddressId] = useState("");
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [addressForm, setAddressForm] = useState(emptyAddress);

  useEffect(() => {
    window.history.pushState({ profileGuard: true }, "", window.location.href);

    const handlePopState = () => {
      navigate("/", { replace: true });
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [navigate]);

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

  const recentOrders = useMemo(() => orders, [orders]);

  const resetAddressForm = () => {
    setEditingAddressId("");
    setAddressForm(emptyAddress);
  };

  const closeAddressModal = () => {
    setIsAddressModalOpen(false);
    resetAddressForm();
  };

  const openNewAddressModal = () => {
    resetAddressForm();
    setIsAddressModalOpen(true);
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

      closeAddressModal();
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
    setIsAddressModalOpen(true);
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
    downloadInvoiceDocument(order, {
      formatPrice,
      formatDate,
      includeCollection: true,
    });
    toast.success("Invoice downloaded");
  };

  return (
    <RouteGuard>
      <section className="page-shell pb-12 pt-32">
        <div className="mx-auto max-w-[1320px]">
          <div className="space-y-6">
            {activeTab !== "dashboard" ? (
              <div className="flex justify-start">
                <button
                  type="button"
                  className="ghost-button px-4 py-2 text-[10px]"
                  onClick={() => {
                    setActiveTab("dashboard");
                    closeAddressModal();
                  }}
                >
                  <FiChevronLeft size={14} />
                  <span>Back</span>
                </button>
              </div>
            ) : null}
            {activeTab === "dashboard" ? (
              <>
                <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="inline-flex h-16 w-16 items-center justify-center rounded-[22px] border border-[#c6a15b]/20 bg-[radial-gradient(circle_at_top,rgba(198,161,91,0.2),rgba(255,255,255,0.03)_65%)] font-display text-3xl text-[#f0d7a1] shadow-[0_18px_40px_rgba(0,0,0,0.18)]">
                        {getNameBadge(user?.name)}
                      </div>
                      <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Overview</p>
                      <div className="mt-2 flex items-center gap-3">
                        <h3 className="font-display text-3xl">{user?.name || "Account dashboard"}</h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab("profile")}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1] transition hover:border-[#c6a15b]/35 hover:bg-[#c6a15b]/16"
                          aria-label="Edit profile"
                        >
                          <FiEdit3 size={16} />
                        </button>
                      </div>
                      <p className="mt-3 text-sm text-white/55">{user?.email}</p>
                    </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.24em] text-white/60">
                        <FiClock size={14} />
                        Member since {user?.createdAt ? new Date(user.createdAt).getFullYear() : "2024"}
                      </span>
                      <span className="inline-flex rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/10 px-4 py-2 text-xs uppercase tracking-[0.24em] text-[#f0d7a1]">
                        {activeOrders.length} active deliveries
                      </span>
                    </div>
                  </div>
                  <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-2">
                    {[
                      { label: "Wishlist", value: `${wishlistItems.length}`, tab: "wishlist", icon: FiHeart },
                      { label: "Addresses", value: `${addresses.length}`, tab: "addresses", icon: FiMapPin },
                    ].map((item) => {
                      const Icon = item.icon;
                      const cardClassName = "rounded-[22px] border border-white/8 bg-[linear-gradient(180deg,rgba(0,0,0,0.18),rgba(255,255,255,0.02))] p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-[#c6a15b]/30 hover:shadow-[0_18px_40px_rgba(0,0,0,0.22)]";

                      if (item.href) {
                        return (
                          <Link key={item.label} to={item.href} className={cardClassName}>
                            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1]">
                              <Icon size={18} />
                            </span>
                            <p className="mt-5 text-xs uppercase tracking-[0.24em] text-white/45">{item.label}</p>
                            <p className="mt-2 font-display text-3xl text-[#f0d7a1]">{item.value}</p>
                          </Link>
                        );
                      }

                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => setActiveTab(item.tab)}
                          className={cardClassName}
                        >
                          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1]">
                            <Icon size={18} />
                          </span>
                          <p className="mt-5 text-xs uppercase tracking-[0.24em] text-white/45">{item.label}</p>
                          <p className="mt-2 font-display text-3xl text-[#f0d7a1]">{item.value}</p>
                        </button>
                      );
                    })}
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
                        <span>View all</span>
                      </button>
                    </div>
                    <div className="mt-6 space-y-4">
                      {recentOrders.slice(0, 3).map((order) => (
                        <div key={order._id} className="rounded-[18px] border border-white/8 bg-black/15 p-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex min-w-0 items-center gap-4">
                              {order.items?.[0]?.image ? (
                                <img
                                  src={order.items[0].image}
                                  alt={order.items[0].name || "Order item"}
                                  className="h-20 w-20 rounded-[18px] object-cover"
                                />
                              ) : null}
                              <div className="min-w-0">
                                <p className="truncate text-xs uppercase tracking-[0.24em] text-[#c6a15b]">
                                  {order.items?.[0]?.name
                                    ? `${order.items[0].name}${order.items.length > 1 ? ` +${order.items.length - 1} more` : ""}`
                                    : `Order ${order._id}`}
                                </p>
                                <p className="mt-2 text-sm text-white/60">{formatStatusLabel(order.orderStatus || order.status)}</p>
                                {order.trackingNumber ? <p className="mt-1 truncate text-xs text-[#c6a15b]">{order.trackingNumber}</p> : null}
                              </div>
                            </div>
                            <button
                              type="button"
                              className="ghost-button shrink-0 px-4 py-2 text-[10px]"
                              onClick={() => handleDownloadInvoice(order)}
                            >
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
                        <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">Cart</p>
                        <h3 className="mt-2 font-display text-3xl">Current cart</h3>
                      </div>
                      <Link to="/cart" className="ghost-button px-4 py-2 text-[10px]">
                        <span>Open cart</span>
                      </Link>
                    </div>
                    <div className="mt-6 space-y-4">
                      {cart.slice(0, 3).map((item, index) => (
                        <div key={`${item.productId}-${item.sizeLabel}-${item.purchaseType}-${index}`} className="rounded-[18px] border border-white/8 bg-black/15 p-4">
                          <div className="flex items-center gap-4">
                            <img src={item.image} alt={item.name} className="h-20 w-20 rounded-[18px] object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-2xl text-[#fff7eb]">{item.name}</p>
                              <p className="mt-1 text-xs uppercase tracking-[0.22em] text-white/45">
                                {[item.purchaseLabel, item.sizeLabel, `Qty ${item.quantity}`].filter(Boolean).join(" - ")}
                              </p>
                              <p className="mt-3 text-sm text-[#f0d7a1]">{formatPrice(item.price)}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {!cart.length ? <p className="text-sm text-white/55">Your cart is empty. Add a perfume to review it here before checkout.</p> : null}
                    </div>
                  </div>
                </div>
              </>
            ) : null}

            {activeTab === "orders" ? (
              <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-6">
                <SectionHeader eyebrow="Order history" title="Track orders and invoices." />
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
                <SectionHeader eyebrow="Wishlist" title="Saved perfumes for later." />
                {wishlistItems.length ? (
                  <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {wishlistItems.map((product) => (
                      <ProductCard key={product._id} product={product} size="compact" />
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
                <SectionHeader
                  eyebrow="Saved addresses"
                  title="Manage delivery destinations."
                  action={
                    <button type="button" className="ghost-button px-4 py-2 text-[10px]" onClick={openNewAddressModal}>
                      <FiPlus size={14} />
                      <span>New address</span>
                    </button>
                  }
                />

                <div className="mt-6 space-y-4">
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
                <SectionHeader eyebrow="Profile details" title="Your account information." />
                <div className="mt-6 grid gap-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-[18px] border border-white/8 bg-black/15 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-white/45">Full name</p>
                      <p className="mt-2 font-display text-2xl text-[#fff7eb]">{user?.name || "Not provided"}</p>
                    </div>
                    <div className="rounded-[18px] border border-white/8 bg-black/15 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-white/45">Phone number</p>
                      <p className="mt-2 font-display text-2xl text-[#fff7eb]">{user?.phone || "Not provided"}</p>
                    </div>
                  </div>
                  <div className="rounded-[18px] border border-white/8 bg-black/15 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-white/45">Email address</p>
                    <p className="mt-2 font-display text-2xl text-[#fff7eb] break-all">{user?.email || "Not provided"}</p>
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    {[
                      { label: "Order history", value: `${orders.length} orders` },
                      { label: "Saved addresses", value: `${addresses.length} saved` },
                      { label: "Cart", value: `${cart.length} items` },
                    ].map((item) => (
                      <div key={item.label} className="rounded-[18px] border border-white/8 bg-black/15 p-4">
                        <p className="text-xs uppercase tracking-[0.24em] text-white/45">{item.label}</p>
                        <p className="mt-2 font-display text-2xl text-[#f0d7a1]">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
        {isAddressModalOpen ? (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-4 py-6">
            <button type="button" className="absolute inset-0" aria-label="Close address form" onClick={closeAddressModal} />
            <div className="relative w-full max-w-4xl rounded-[30px] border border-white/10 bg-[#0c0c0d] p-6 shadow-[0_30px_120px_rgba(0,0,0,0.45)]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-[#c6a15b]">
                    {editingAddressId ? "Edit address" : "New address"}
                  </p>
                  <h3 className="mt-2 font-display text-3xl text-[#fff7eb]">
                    {editingAddressId ? "Update delivery details." : "Add a delivery destination."}
                  </h3>
                </div>
                <button type="button" className="ghost-button px-4 py-2 text-[10px]" onClick={closeAddressModal}>
                  <span>Close</span>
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
                  <button type="button" className="ghost-button" onClick={closeAddressModal}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : null}
      </section>
    </RouteGuard>
  );
}
