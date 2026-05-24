import { useState } from "react";
import { Link } from "react-router";
import { toast } from "react-hot-toast";
import { FiCornerUpLeft, FiSlash } from "react-icons/fi";
import { PageHero } from "../components/common/PageHero";
import { StatusView } from "../components/common/StatusView";
import { useStore } from "../contexts/StoreContext";
import { formatPrice } from "../utils/format";

const cancellableStatuses = ["pending", "confirmed", "processing"];
const returnableStatuses = ["delivered"];

function normalizeStatus(status = "") {
  return String(status).toLowerCase();
}

function formatStatusLabel(status = "") {
  const value = String(status || "").trim();
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : "Pending";
}

export function OrdersPage() {
  const { orders, cancelMyOrder, returnMyOrder } = useStore();
  const [activeOrderId, setActiveOrderId] = useState("");

  const handleCancel = async (orderId) => {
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

  const handleReturn = async (orderId) => {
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

  return (
    <section className="page-shell py-14">
      <PageHero
        eyebrow="Orders"
        title="Track every purchase, delivery status, and fragrance archive in one place."
        copy="Order history now includes cancellation and return actions when the order stage allows it."
      />
      {orders.length ? (
        <div className="grid gap-5">
          {orders.map((order) => {
            const status = normalizeStatus(order.orderStatus);
            const isPendingAction = activeOrderId === order._id;

            return (
              <div key={order._id} className="dashboard-panel">
                <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">{formatStatusLabel(order.orderStatus)}</p>
                    <h2 className="mt-2 font-display text-3xl">Order {order._id}</h2>
                    <p className="mt-2 text-sm text-white/55">{new Date(order.createdAt).toLocaleDateString()}</p>
                    <div className="mt-4 space-y-2 text-sm text-white/60">
                      {order.items?.map((item, index) => (
                        <p key={`${order._id}-${index}`}>
                          {[`${item.name} x${item.quantity}`, item.purchaseLabel || "", item.sizeLabel || ""].filter(Boolean).join(" • ")}
                        </p>
                      ))}
                    </div>
                    <div className="mt-4 text-sm leading-7 text-white/60">
                      <p>{order.shippingAddress?.name}</p>
                      <p>{order.shippingAddress?.fullAddress}</p>
                      <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zip}</p>
                    </div>
                    {order.trackingNumber ? (
                      <p className="mt-4 text-xs uppercase tracking-[0.24em] text-[#f0d7a1]">Tracking: {order.trackingNumber}</p>
                    ) : null}
                    {order.refundStatus && order.refundStatus !== "none" ? (
                      <p className="mt-2 text-xs uppercase tracking-[0.24em] text-white/45">
                        Refund: {formatStatusLabel(order.refundStatus)}
                      </p>
                    ) : null}
                    <div className="mt-5 flex flex-wrap gap-3">
                      {cancellableStatuses.includes(status) ? (
                        <button
                          type="button"
                          className="ghost-button px-5 py-3 text-[10px] disabled:cursor-not-allowed disabled:opacity-60"
                          disabled={isPendingAction}
                          onClick={() => handleCancel(order._id)}
                        >
                          <FiSlash size={14} />
                          <span>{isPendingAction ? "Cancelling..." : "Cancel order"}</span>
                        </button>
                      ) : null}
                      {returnableStatuses.includes(status) ? (
                        <button
                          type="button"
                          className="ghost-button px-5 py-3 text-[10px] disabled:cursor-not-allowed disabled:opacity-60"
                          disabled={isPendingAction}
                          onClick={() => handleReturn(order._id)}
                        >
                          <FiCornerUpLeft size={14} />
                          <span>{isPendingAction ? "Submitting..." : "Request return"}</span>
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <p className="text-xl text-[#f0d7a1]">{formatPrice(order.totalAmount)}</p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <StatusView
          title="No orders yet"
          copy="Your completed and in-progress purchases will appear here once you check out."
          action={<Link to="/shop" className="gold-button">Start Shopping</Link>}
        />
      )}
    </section>
  );
}
