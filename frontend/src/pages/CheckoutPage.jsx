import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";
import { api, extractErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

const paymentOptions = [
  {
    id: "cod",
    label: "Cash on Delivery",
    copy: "Pay when your order arrives at your doorstep.",
  },
  {
    id: "razorpay",
    label: "Razorpay",
    copy: "Use cards, UPI, wallets, or net banking through Razorpay.",
  },
];

function formatAddressLine(address) {
  return [address.fullAddress, address.city, address.state, address.country, address.zip]
    .filter(Boolean)
    .join(", ");
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { cart, products, placeOrder } = useStore();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);

  const cartItems = useMemo(
    () =>
      cart.map((item) => ({
        ...item,
        product: products.find((product) => product._id === item.productId),
      })),
    [cart, products],
  );
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = cartItems.length ? 0 : 0;
  const tax = 0;
  const discount = 0;
  const total = subtotal + shipping + tax - discount;
  const selectedAddress = addresses.find((address) => address._id === selectedAddressId) || null;
  const selectedPaymentOption = paymentOptions.find((option) => option.id === paymentMethod) || paymentOptions[0];

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error("Please log in before checkout");
      navigate("/auth", { state: { from: "/checkout" }, replace: true });
      return;
    }
    if (!cart.length) {
      toast.error("Your cart is empty");
      navigate("/cart", { replace: true });
    }
  }, [isAuthenticated, cart.length, navigate]);

  useEffect(() => {
    async function loadAddresses() {
      if (!isAuthenticated) {
        setAddresses([]);
        setIsLoadingAddresses(false);
        return;
      }

      try {
        const { data } = await api.get("/addresses");
        const items = data.addresses || [];
        setAddresses(items);
        const defaultAddress = items.find((address) => address.isDefault) || items[0];
        setSelectedAddressId(defaultAddress?._id || "");
      } catch (error) {
        toast.error(extractErrorMessage(error, "Unable to load saved addresses"));
        setAddresses([]);
      } finally {
        setIsLoadingAddresses(false);
      }
    }

    loadAddresses();
  }, [isAuthenticated]);

  const handlePlaceOrder = async () => {
    if (!cartItems.length) {
      toast.error("Your cart is empty");
      navigate("/cart");
      return;
    }

    if (!selectedAddress) {
      toast.error("Select a delivery address to continue");
      return;
    }

    try {
      setIsSubmitting(true);
      await placeOrder({
        items: cartItems.map((item) => ({
          product: item.productId,
          quantity: item.quantity,
          price: item.price,
          name: item.name,
          image: item.image,
          purchaseType: item.purchaseType || "",
          purchaseLabel: item.purchaseLabel || "",
          sizeLabel: item.sizeLabel || "",
        })),
        shippingAddress: selectedAddress,
        paymentMethod: paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay",
        taxAmount: tax,
        shippingAmount: shipping,
      });

      toast.success(
        paymentMethod === "cod"
          ? "Order placed with Cash on Delivery"
          : "Order placed successfully",
      );
      navigate("/order-success");
    } catch (error) {
      toast.error(extractErrorMessage(error, "Unable to place order"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-shell py-16 sm:py-20">
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.05fr)_420px] xl:gap-10">
        <div className="space-y-8">
          <section className="dashboard-panel rounded-[30px] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Delivery Address</p>
                <h2 className="mt-3 font-display text-3xl text-white">Choose where this order should arrive</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-white/55">
                  Saved addresses appear here so you can move through checkout without filling everything again.
                </p>
              </div>
              <Link to="/profile" className="ghost-button">
                Manage Addresses
              </Link>
            </div>

            <div className="mt-6 grid gap-4">
              {isLoadingAddresses ? (
                <p className="text-sm text-white/55">Loading saved addresses...</p>
              ) : null}

              {!isLoadingAddresses && !addresses.length ? (
                <div className="rounded-[24px] border border-white/10 bg-black/20 p-6">
                  <p className="text-sm leading-7 text-white/60">
                    No saved addresses found yet. Add one from your profile before placing this order.
                  </p>
                </div>
              ) : null}

              {addresses.map((address) => {
                const active = address._id === selectedAddressId;

                return (
                  <button
                    key={address._id}
                    type="button"
                    onClick={() => setSelectedAddressId(address._id)}
                    className={`rounded-[24px] border p-5 text-left transition duration-300 ${
                      active
                        ? "border-[#c6a15b]/40 bg-[linear-gradient(135deg,rgba(198,161,91,0.18),rgba(198,161,91,0.06))] shadow-[0_18px_40px_rgba(0,0,0,0.16)]"
                        : "border-white/10 bg-black/20 hover:border-[#c6a15b]/18 hover:bg-black/28"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-base font-semibold text-white">{address.name || user?.name}</p>
                          {address.isDefault ? (
                            <span className="rounded-full border border-[#c6a15b]/26 px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-[#dcbc84]">
                              Default
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-2 text-sm leading-7 text-white/62">{formatAddressLine(address)}</p>
                        {address.phone ? <p className="mt-2 text-sm text-white/50">{address.phone}</p> : null}
                      </div>
                      <span
                        className={`mt-1 inline-flex h-5 w-5 flex-none rounded-full border ${
                          active ? "border-[#dcbc84] bg-[#dcbc84] shadow-[0_0_0_4px_rgba(220,188,132,0.14)]" : "border-white/25"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="dashboard-panel rounded-[30px] p-6 sm:p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Payment Method</p>
            <h2 className="mt-3 font-display text-3xl text-white">Select how you want to pay</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/55">
              Pick the method you want us to attach to this order now. You can still review everything before placing it.
            </p>

            <div className="mt-6 grid gap-4">
              {paymentOptions.map((option) => {
                const active = option.id === paymentMethod;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPaymentMethod(option.id)}
                    className={`rounded-[24px] border p-5 text-left transition duration-300 ${
                      active
                        ? "border-[#c6a15b]/40 bg-[linear-gradient(135deg,rgba(198,161,91,0.16),rgba(198,161,91,0.05))]"
                        : "border-white/10 bg-black/20 hover:border-[#c6a15b]/18 hover:bg-black/28"
                    }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-base font-semibold text-white">{option.label}</p>
                          <p className="mt-2 text-sm leading-7 text-white/58">{option.copy}</p>
                        </div>
                        <span
                          className={`mt-1 inline-flex h-5 w-5 flex-none rounded-full border ${
                            active ? "border-[#dcbc84] bg-[#dcbc84] shadow-[0_0_0_4px_rgba(220,188,132,0.14)]" : "border-white/25"
                          }`}
                        />
                      </div>
                    </button>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="dashboard-panel h-fit rounded-[30px] p-6 sm:p-8 xl:sticky xl:top-32">
          <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Order Summary</p>
          <h2 className="mt-3 font-display text-3xl text-white">Review before placing</h2>
          <div className="mt-5 rounded-[22px] border border-white/10 bg-[linear-gradient(135deg,rgba(198,161,91,0.12),rgba(0,0,0,0.08))] p-4">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#dcbc84]">Selected payment</p>
            <p className="mt-2 text-base font-semibold text-white">{selectedPaymentOption.label}</p>
            <p className="mt-1 text-sm leading-6 text-white/55">{selectedPaymentOption.copy}</p>
          </div>

          <div className="mt-6">
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 text-[11px] uppercase tracking-[0.24em] text-white/45">
              <span>Product details</span>
              <span>{cartItems.length} items</span>
            </div>
            <div className="space-y-4">
            {cartItems.map((item) => {
              const itemMeta = [`Qty ${item.quantity}`, item.purchaseLabel || "", item.sizeLabel || ""]
                .filter(Boolean)
                .join(" • ");

              return (
                <div
                  key={`${item.productId}-${item.purchaseType || "default"}-${item.sizeLabel || "default"}`}
                  className="flex items-center gap-4 rounded-[22px] border border-white/10 bg-black/20 p-4"
                >
                  <img src={item.image} alt={item.name} className="h-20 w-18 rounded-[16px] object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[1.7rem] leading-tight text-white">{item.name}</p>
                    <p className="mt-2 text-sm text-white/55">{itemMeta}</p>
                  </div>
                  <p className="text-sm font-medium text-[#f0d7a1]">{formatPrice(item.price * item.quantity)}</p>
                </div>
              );
            })}
            </div>
          </div>

          <div className="mt-8 space-y-3 text-sm text-white/70">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{shipping ? formatPrice(shipping) : "Complimentary"}</span>
            </div>
            <div className="flex justify-between">
              <span>Discounts</span>
              <span>{discount ? `-${formatPrice(discount)}` : "None"}</span>
            </div>
            <div className="flex justify-between">
              <span>Taxes</span>
              <span>{tax ? formatPrice(tax) : "Included"}</span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-4 text-base text-white">
              <span>Final amount</span>
              <span className="text-2xl font-semibold text-[#f0d7a1]">{formatPrice(total)}</span>
            </div>
          </div>

          <div className="mt-6 rounded-[22px] border border-white/10 bg-black/20 p-5 text-sm leading-7 text-white/60">
            {selectedAddress
              ? `Delivering to ${selectedAddress.city || selectedAddress.state || selectedAddress.country || "your saved address"} with ${selectedPaymentOption.label}.`
              : "Select a delivery address to unlock order placement."}
          </div>

          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={isSubmitting || !cartItems.length || !selectedAddress}
            className="gold-button mt-8 w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Processing..."
              : paymentMethod === "cod"
                ? "Place COD Order"
                : "Place Razorpay Order"}
          </button>
        </aside>
      </div>
    </section>
  );
}
