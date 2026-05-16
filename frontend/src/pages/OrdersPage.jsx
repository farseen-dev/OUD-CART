import { Link } from "react-router";
import { PageHero } from "../components/common/PageHero";
import { StatusView } from "../components/common/StatusView";
import { useStore } from "../contexts/StoreContext";
import { formatPrice } from "../utils/format";

export function OrdersPage() {
  const { orders } = useStore();

  return (
    <section className="page-shell py-14">
      <PageHero
        eyebrow="Orders"
        title="Track every purchase, delivery status, and fragrance archive in one place."
        copy="Order history is structured for future shipment timelines, order detail pages, and cancellation flows."
      />
      {orders.length ? (
        <div className="grid gap-5">
          {orders.map((order) => (
            <div key={order._id} className="dashboard-panel">
              <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">{order.orderStatus}</p>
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
                  {order.trackingNumber ? <p className="mt-4 text-xs uppercase tracking-[0.24em] text-[#f0d7a1]">Tracking: {order.trackingNumber}</p> : null}
                </div>
                <p className="text-xl text-[#f0d7a1]">{formatPrice(order.totalAmount)}</p>
              </div>
            </div>
          ))}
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
