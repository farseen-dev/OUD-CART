import { useEffect, useMemo, useState } from "react";
import { FiTruck, FiX } from "react-icons/fi";
import { orderStatuses, refundStatuses, formatStatusLabel, LOW_STOCK_THRESHOLD } from "../config/adminConfig";
import { formatPrice } from "../../utils/format";

function getDiscountPercent(price, discountPrice) {
  const basePrice = Number(price || 0);
  const offerPrice = Number(discountPrice || 0);

  if (!basePrice || offerPrice <= 0 || offerPrice >= basePrice) {
    return 0;
  }

  return Math.round(((basePrice - offerPrice) / basePrice) * 100);
}

function getDiscountPrice(price, discountPercent) {
  const basePrice = Number(price || 0);
  const percent = Math.max(0, Math.min(100, Number(discountPercent || 0)));

  if (!basePrice || !percent) {
    return 0;
  }

  return Math.round(basePrice - (basePrice * percent) / 100);
}

function isRevenueEligibleOrder(order) {
  const orderStatus = String(order?.orderStatus || "").toLowerCase();
  const refundStatus = String(order?.refundStatus || "").toLowerCase();

  if (orderStatus === "cancelled" || orderStatus === "returned") {
    return false;
  }

  if (refundStatus === "requested" || refundStatus === "approved" || refundStatus === "refunded") {
    return false;
  }

  return true;
}

export function UserOrdersModal({ summary, onClose }) {
  if (!summary) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/35 px-4 backdrop-blur-sm">
      <div className="w-full max-w-3xl overflow-hidden rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_30px_90px_rgba(15,23,42,0.16)]">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Customer Summary</p>
            <h3 className="mt-2 font-display text-4xl text-slate-900">{summary.user.name}</h3>
            <p className="mt-2 text-sm text-slate-500">{summary.user.email}</p>
          </div>
          <button type="button" onClick={onClose} className="admin-icon-button">
            <FiX size={15} />
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Total Orders</p>
            <p className="mt-3 font-display text-4xl text-[#f0d7a1]">{summary.totalOrders}</p>
          </div>
          <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Total Spend</p>
            <p className="mt-3 font-display text-4xl text-[#f0d7a1]">{formatPrice(summary.totalSpend || 0)}</p>
          </div>
          <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Recent Orders</p>
            <p className="mt-3 font-display text-4xl text-[#f0d7a1]">{summary.recentOrders.length}</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {summary.recentOrders.map((order) => (
            <div key={order._id} className="rounded-[20px] border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">{order._id}</p>
                  <p className="mt-2 text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <p className="text-sm text-slate-600">{order.orderStatus}</p>
                <p className="text-lg text-[#f0d7a1]">{formatPrice(order.totalAmount || 0)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function InvoiceModal({ order, onClose, onSaveTracking }) {
  const [status, setStatus] = useState(order?.orderStatus || "pending");
  const [refundStatus, setRefundStatus] = useState(order?.refundStatus || "none");
  const [trackingNumber, setTrackingNumber] = useState(order?.trackingNumber || "");

  useEffect(() => {
    setStatus(order?.orderStatus || "pending");
    setRefundStatus(order?.refundStatus || "none");
    setTrackingNumber(order?.trackingNumber || "");
  }, [order]);

  if (!order) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/35 px-4 py-4 backdrop-blur-sm sm:px-6 sm:py-6" onClick={onClose}>
      <div
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_30px_90px_rgba(15,23,42,0.16)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex shrink-0 items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Invoice View</p>
            <h3 className="mt-2 font-display text-4xl text-slate-900">Order {order._id}</h3>
            <p className="mt-2 text-sm text-slate-500">{order.user?.name || order.shippingAddress?.name}</p>
          </div>
          <button type="button" onClick={onClose} className="admin-icon-button">
            <FiX size={15} />
          </button>
        </div>

        <div className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
          <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
            <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Items</p>
              <div className="mt-4 space-y-3">
                {order.items?.map((item) => (
                  <div key={`${order._id}-${item.product}`} className="flex items-center justify-between rounded-[16px] border border-slate-200 bg-white p-4">
                    <div>
                      <p className="text-sm text-slate-900">{item.name}</p>
                      <p className="mt-1 text-xs text-slate-500">Qty {item.quantity}{item.sizeLabel ? ` • ${item.sizeLabel}` : ""}</p>
                    </div>
                    <p className="text-sm text-[#f0d7a1]">{formatPrice((item.price || 0) * (item.quantity || 1))}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Shipping Address</p>
                <div className="mt-4 text-sm leading-7 text-slate-600">
                  <p className="text-slate-900">{order.shippingAddress?.name}</p>
                  <p>{order.shippingAddress?.fullAddress}</p>
                  <p>{order.shippingAddress?.city}, {order.shippingAddress?.state}</p>
                  <p>{order.shippingAddress?.country} {order.shippingAddress?.zip}</p>
                  <p>{order.shippingAddress?.phone}</p>
                </div>
              </div>

              <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Fulfillment</p>
                <div className="mt-4 grid gap-4">
                  <select className="field-input" value={status} onChange={(event) => setStatus(event.target.value)}>
                    {orderStatuses.map((item) => (
                      <option key={item} value={item}>
                        {formatStatusLabel(item)}
                      </option>
                    ))}
                  </select>
                  <select className="field-input" value={refundStatus} onChange={(event) => setRefundStatus(event.target.value)}>
                    {refundStatuses.map((item) => (
                      <option key={item} value={item}>
                        {formatStatusLabel(item)}
                      </option>
                    ))}
                  </select>
                  <input
                    className="field-input"
                    placeholder="Tracking number"
                    value={trackingNumber}
                    onChange={(event) => setTrackingNumber(event.target.value)}
                  />
                  <button type="button" className="admin-primary-button justify-center" onClick={() => onSaveTracking(order._id, status, trackingNumber, refundStatus)}>
                    <FiTruck size={15} />
                    <span className="ml-2">Save Fulfillment</span>
                  </button>
                </div>
              </div>

              <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Totals</p>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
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
                  <div className="flex justify-between border-t border-slate-200 pt-3 text-base text-slate-900">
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

export function ProductInsightsModal({ product, adminOrders, onClose, onSaveStock, isSavingStock }) {
  const [selectedPurchaseType, setSelectedPurchaseType] = useState(product?.defaultPurchaseType || product?.purchaseOptions?.[0]?.type || "original");
  const [sizeOptions, setSizeOptions] = useState(product?.sizeOptions || []);
  const [price, setPrice] = useState(0);
  const [discountPercent, setDiscountPercent] = useState(0);

  useEffect(() => {
    setSelectedPurchaseType(product?.defaultPurchaseType || product?.purchaseOptions?.[0]?.type || "original");
  }, [product]);

  const purchaseOptions = useMemo(() => {
    if (!product?.purchaseOptions?.length) {
      return [
        {
          type: product?.productType || "original",
          label: product?.productType === "inspired" ? "Inspired" : "Original",
          price: Number(product?.price || 0),
          discountPrice: Number(product?.discountPrice || 0),
          sizeOptions: product?.sizeOptions || [],
        },
      ];
    }

    return product.purchaseOptions;
  }, [product]);

  const selectedPurchaseOption = useMemo(
    () => purchaseOptions.find((option) => option.type === selectedPurchaseType) || purchaseOptions[0] || null,
    [purchaseOptions, selectedPurchaseType],
  );

  useEffect(() => {
    setSizeOptions(
      selectedPurchaseOption?.sizeOptions?.length
        ? selectedPurchaseOption.sizeOptions.map((item) => ({
            label: item.label || "",
            stock: Number(item.stock ?? 0),
            price: Number(item.price ?? 0),
            discountPrice: Number(item.discountPrice ?? 0),
          }))
        : product?.size
          ? [{
              label: product.size,
              stock: Number(product.stock ?? 0),
              price: Number(selectedPurchaseOption?.price ?? product.price ?? 0),
              discountPrice: Number(selectedPurchaseOption?.discountPrice ?? product.discountPrice ?? 0),
            }]
          : [],
    );
    setPrice(Number(selectedPurchaseOption?.price ?? product?.price ?? 0));
    setDiscountPercent(
      getDiscountPercent(
        Number(selectedPurchaseOption?.price ?? product?.price ?? 0),
        Number(selectedPurchaseOption?.discountPrice ?? product?.discountPrice ?? 0),
      ),
    );
  }, [product, selectedPurchaseOption]);

  const salesSummary = useMemo(() => {
    if (!product) {
      return { unitsSold: 0, orderCount: 0, revenue: 0, lastOrderAt: null, recentSales: [] };
    }

    const matchedOrders = adminOrders
      .filter(isRevenueEligibleOrder)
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

  const hasInspiredOption = purchaseOptions.some((option) => option.type === "inspired");
  const stockCount = sizeOptions.reduce((sum, item) => sum + Number(item.stock || 0), 0);
  const stockTone = stockCount <= LOW_STOCK_THRESHOLD ? "Low Stock" : "Healthy";
  const offerPrice = getDiscountPrice(price, discountPercent);
  const displayPrice = offerPrice > 0 ? offerPrice : price || 0;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/35 px-4 py-4 backdrop-blur-sm sm:px-6 sm:py-6" onClick={onClose}>
      <div
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_30px_90px_rgba(15,23,42,0.16)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex shrink-0 items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Product Insights</p>
            <h3 className="mt-2 font-display text-3xl text-slate-900 sm:text-4xl">{product.name}</h3>
            <p className="mt-2 text-sm text-slate-500">{product.brand} • {product.sku || "No SKU"} • {product.category}</p>
          </div>
          <button type="button" onClick={onClose} className="admin-icon-button">
            <FiX size={15} />
          </button>
        </div>

        <div className="scrollbar-hidden min-h-0 max-h-[calc(100dvh-12rem)] flex-1 overflow-y-auto overscroll-contain pr-1 sm:max-h-[calc(100dvh-13rem)]">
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
                        <p className="text-sm text-[#f0d7a1]">{sale.units} pcs • {formatPrice(sale.revenue)}</p>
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
                {hasInspiredOption ? (
                  <div className="mt-4 inline-flex rounded-full border border-white/10 bg-black/25 p-1">
                    {purchaseOptions
                      .filter((option) => option.type === "original" || option.type === "inspired")
                      .map((option) => (
                        <button
                          key={option.type}
                          type="button"
                          onClick={() => setSelectedPurchaseType(option.type)}
                          className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.22em] transition ${
                            option.type === selectedPurchaseType
                              ? "bg-[#c6a15b] text-[#16110d]"
                              : "text-white/60 hover:text-white"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                  </div>
                ) : null}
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
                    <span>Base Price</span>
                    <span>{formatPrice(price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount</span>
                    <span>{discountPercent ? `${discountPercent}%` : "None"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Offer Price</span>
                    <span>{formatPrice(displayPrice)}</span>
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
                <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Update Pricing & Sizes</p>
                <p className="mt-2 text-sm text-white/55">Manage base price, discount, and stock for the selected product type in one place.</p>
                <div className="mt-4 grid gap-4">
                  <div className="grid gap-3 md:grid-cols-2">
                    <input
                      type="number"
                      min="0"
                      className="field-input"
                      placeholder="Base price"
                      value={price > 0 ? price : ""}
                      onChange={(event) => setPrice(Number(event.target.value || 0))}
                    />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="field-input"
                      placeholder="Discount %"
                      value={discountPercent > 0 ? discountPercent : ""}
                      onChange={(event) => setDiscountPercent(Number(event.target.value || 0))}
                    />
                  </div>
                  <input
                    className="field-input"
                    placeholder="Offer price"
                    value={offerPrice > 0 ? offerPrice : ""}
                    readOnly
                  />
                  {sizeOptions.map((item, index) => (
                    <div key={`${item.label || "edit-size"}-${index}`} className="grid gap-3 md:grid-cols-[1fr_120px]">
                      <input
                        className="field-input"
                        value={item.label}
                        onChange={(event) =>
                          setSizeOptions((current) =>
                            current.map((entry, entryIndex) => (entryIndex === index ? { ...entry, label: event.target.value } : entry)),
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
                            current.map((entry, entryIndex) => (entryIndex === index ? { ...entry, stock: event.target.value } : entry)),
                          )
                        }
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    className="admin-primary-button justify-center"
                    onClick={() =>
                      onSaveStock(product, sizeOptions, selectedPurchaseOption?.type || "original", {
                        price,
                        discountPrice: offerPrice,
                      })
                    }
                    disabled={isSavingStock}
                  >
                    {isSavingStock ? "Saving..." : "Save Pricing & Sizes"}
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
