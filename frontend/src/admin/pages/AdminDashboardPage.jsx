import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "react-hot-toast";
import { StatusView } from "../../components/common/StatusView";
import { RouteGuard } from "../../components/common/RouteGuard";
import { useAuth } from "../../contexts/AuthContext";
import { useStore } from "../../contexts/StoreContext";
import { AdminSidebar } from "../components/AdminSidebar";
import { InvoiceModal, ProductInsightsModal, UserOrdersModal } from "../components/AdminModals";
import {
  CategoriesTab,
  ImagesTab,
  OrdersTab,
  OverviewTab,
  ProductsTab,
  ReviewsTab,
  UsersTab,
} from "../components/AdminDashboardTabs";
import { LOW_STOCK_THRESHOLD, defaultAdminTab, emptyCategoryForm, isValidAdminTab } from "../config/adminConfig";
import { formatPrice } from "../../utils/format";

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

export function AdminDashboardPage() {
  const { isAdmin, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    analytics,
    adminOrders,
    adminUsers,
    adminReviews,
    products,
    categories,
    homeConfig,
    refreshAdmin,
    deleteProduct,
    updateProduct,
    updateAdminOrderStatus,
    deleteAdminUser,
    updateAdminUserBlockStatus,
    getAdminUserSummary,
    updateAdminReviewStatus,
    deleteAdminReview,
    saveHomeConfig,
    createCategory,
    updateCategory,
    deleteCategory,
    uploadAdminImage,
  } = useStore();
  const tabFromUrl = searchParams.get("tab");
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(() => (isValidAdminTab(tabFromUrl) ? tabFromUrl : defaultAdminTab));
  const [userSummary, setUserSummary] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loadingUserId, setLoadingUserId] = useState("");
  const [busyUserId, setBusyUserId] = useState("");
  const [busyReviewId, setBusyReviewId] = useState("");
  const [isSavingStock, setIsSavingStock] = useState(false);
  const [heroSlides, setHeroSlides] = useState([]);
  const [isSavingHero, setIsSavingHero] = useState(false);
  const [legacySectionImage, setLegacySectionImage] = useState("");
  const [originalCollectionImage, setOriginalCollectionImage] = useState("");
  const [inspiredCollectionImage, setInspiredCollectionImage] = useState("");
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm);
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [isSavingCategory, setIsSavingCategory] = useState(false);

  useEffect(() => {
    const nextTab = isValidAdminTab(tabFromUrl) ? tabFromUrl : defaultAdminTab;
    setActiveTab((current) => (current === nextTab ? current : nextTab));
  }, [tabFromUrl]);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setSearchParams((current) => {
      const nextParams = new URLSearchParams(current);
      nextParams.set("tab", nextTab);
      return nextParams;
    }, { replace: true });
  };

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
    setOriginalCollectionImage(homeConfig?.originalCollectionImage || "");
    setInspiredCollectionImage(homeConfig?.inspiredCollectionImage || "");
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

  const revenueAnalytics = useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const key = `${monthDate.getFullYear()}-${monthDate.getMonth()}`;
      return {
        key,
        label: monthDate.toLocaleDateString(undefined, { month: "short" }),
        revenue: 0,
        orders: 0,
      };
    });

    const currentWindowStart = new Date(now);
    currentWindowStart.setDate(now.getDate() - 30);
    const previousWindowStart = new Date(now);
    previousWindowStart.setDate(now.getDate() - 60);

    let current30DaysRevenue = 0;
    let previous30DaysRevenue = 0;

    adminOrders.forEach((order) => {
      const createdAt = new Date(order.createdAt || Date.now());
      const monthKey = `${createdAt.getFullYear()}-${createdAt.getMonth()}`;
      const matchedMonth = months.find((item) => item.key === monthKey);
      const orderTotal = Number(order.totalAmount || 0);
      const isRevenueEligible = isRevenueEligibleOrder(order);

      if (matchedMonth && isRevenueEligible) {
        matchedMonth.revenue += orderTotal;
        matchedMonth.orders += 1;
      }

      if (isRevenueEligible && createdAt >= currentWindowStart) {
        current30DaysRevenue += orderTotal;
      } else if (isRevenueEligible && createdAt >= previousWindowStart) {
        previous30DaysRevenue += orderTotal;
      }
    });

    const maxRevenue = Math.max(...months.map((item) => item.revenue), 1);
    const growth = previous30DaysRevenue > 0
      ? ((current30DaysRevenue - previous30DaysRevenue) / previous30DaysRevenue) * 100
      : current30DaysRevenue > 0
        ? 100
        : 0;

    return {
      months,
      maxRevenue,
      current30DaysRevenue,
      previous30DaysRevenue,
      growth,
    };
  }, [adminOrders]);

  const ordersSummary = useMemo(() => {
    const counts = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"].reduce(
      (accumulator, status) => ({ ...accumulator, [status]: 0 }),
      {},
    );
    let totalUnits = 0;

    adminOrders.forEach((order) => {
      const status = String(order.orderStatus || "pending").toLowerCase();
      counts[status] = (counts[status] || 0) + 1;
      if (isRevenueEligibleOrder(order)) {
        totalUnits += (order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
      }
    });

    const revenueOrders = adminOrders.filter(isRevenueEligibleOrder);
    const totalRevenue = revenueOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
    const averageOrderValue = revenueOrders.length ? totalRevenue / revenueOrders.length : 0;

    return { counts, totalUnits, averageOrderValue };
  }, [adminOrders]);

  const topSellingPerfumes = useMemo(() => {
    const salesMap = new Map();

    adminOrders
      .filter(isRevenueEligibleOrder)
      .forEach((order) => {
      (order.items || []).forEach((item) => {
        const key = item.product?._id || item.product || item.name;
        const existing = salesMap.get(key) || {
          key,
          name: item.name || "Perfume",
          unitsSold: 0,
          revenue: 0,
          image: item.image || "",
        };

        existing.unitsSold += Number(item.quantity || 0);
        existing.revenue += Number(item.price || 0) * Number(item.quantity || 0);
        if (!existing.image && item.image) {
          existing.image = item.image;
        }

        salesMap.set(key, existing);
      });
    });

    return Array.from(salesMap.values())
      .sort((a, b) => (b.unitsSold !== a.unitsSold ? b.unitsSold - a.unitsSold : b.revenue - a.revenue))
      .slice(0, 5);
  }, [adminOrders]);

  const userStatistics = useMemo(() => {
    const activeWindowStart = new Date();
    activeWindowStart.setDate(activeWindowStart.getDate() - 30);

    const orderCountByUser = new Map();
    const activeCustomerIds = new Set();

    adminOrders.forEach((order) => {
      const userId = order.user?._id || order.user || order.shippingAddress?.email || order._id;
      orderCountByUser.set(userId, (orderCountByUser.get(userId) || 0) + 1);

      const createdAt = new Date(order.createdAt || Date.now());
      if (createdAt >= activeWindowStart) {
        activeCustomerIds.add(userId);
      }
    });

    const repeatCustomers = Array.from(orderCountByUser.values()).filter((count) => count > 1).length;
    const conversionBase = customerUsers.length || 1;

    return {
      totalCustomers: customerUsers.length,
      activeCustomers: activeCustomerIds.size,
      repeatCustomers,
      repeatRate: repeatCustomers ? Math.round((repeatCustomers / conversionBase) * 100) : 0,
    };
  }, [adminOrders, customerUsers]);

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

  const saveCollectionImages = async () => {
    try {
      await saveHomeConfig({
        originalCollectionImage: originalCollectionImage.trim(),
        inspiredCollectionImage: inspiredCollectionImage.trim(),
      });
      toast.success("Collection images updated");
    } catch (error) {
      toast.error(error.message || "Unable to save collection images");
    }
  };

  const resetCategoryForm = () => {
    setCategoryForm(emptyCategoryForm);
    setEditingCategoryId("");
  };

  const saveCategoryEntry = async () => {
    try {
      setIsSavingCategory(true);
      const payload = {
        name: categoryForm.name.trim(),
        description: categoryForm.description.trim(),
        image: categoryForm.image.trim(),
        productType: categoryForm.productType,
        sortOrder: Number(categoryForm.sortOrder || 0),
        featured: Boolean(categoryForm.featured),
      };

      if (!payload.name) {
        toast.error("Category name is required");
        return false;
      }

      if (editingCategoryId) {
        await updateCategory(editingCategoryId, payload);
        toast.success("Category updated");
      } else {
        await createCategory(payload);
        toast.success("Category created");
      }

      resetCategoryForm();
      return true;
    } catch (error) {
      toast.error(error.message || "Unable to save category");
      return false;
    } finally {
      setIsSavingCategory(false);
    }
  };

  const saveOrderFulfillment = async (orderId, status, trackingNumber, refundStatus) => {
    try {
      const updated = await updateAdminOrderStatus(orderId, { status, trackingNumber, refundStatus });
      setSelectedOrder(updated);
      toast.success("Order fulfillment updated");
    } catch (error) {
      toast.error(error.message || "Unable to update order");
    }
  };

  const toggleUserBlock = async (user) => {
    try {
      setBusyUserId(user._id);
      await updateAdminUserBlockStatus(user._id, !user.isBlocked);
      toast.success(user.isBlocked ? "Customer unblocked" : "Customer blocked");
    } catch (error) {
      toast.error(error.message || "Unable to update customer");
    } finally {
      setBusyUserId("");
    }
  };

  const handleReviewApproval = async (review, approvalStatus) => {
    try {
      setBusyReviewId(review._id);
      await updateAdminReviewStatus(review._id, approvalStatus);
      toast.success(approvalStatus === "approved" ? "Review approved" : "Review moved to pending");
    } catch (error) {
      toast.error(error.message || "Unable to update review");
    } finally {
      setBusyReviewId("");
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      setBusyReviewId(reviewId);
      await deleteAdminReview(reviewId);
      toast.success("Review deleted");
    } catch (error) {
      toast.error(error.message || "Unable to delete review");
    } finally {
      setBusyReviewId("");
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
                <tbody>${itemRows}</tbody>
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
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `;

    invoiceWindow.document.open();
    invoiceWindow.document.write(invoiceMarkup);
    invoiceWindow.document.close();
  };

  const saveProductStock = async (
    product,
    sizeOptions,
    purchaseType = product.defaultPurchaseType || product.productType || "original",
    pricing = {},
  ) => {
    const normalizedSizeOptions = sizeOptions
      .map((item) => ({
        label: item.label?.trim() || "",
        stock: Number(item.stock || 0),
      }))
      .filter((item) => item.label);

    if (!normalizedSizeOptions.length || normalizedSizeOptions.some((item) => !Number.isFinite(item.stock) || item.stock < 0)) {
      toast.error("Please enter valid size and stock values");
      return;
    }

    try {
      setIsSavingStock(true);
      const nextPurchaseOptions = product.purchaseOptions?.length
        ? product.purchaseOptions.map((option) =>
            option.type === purchaseType
              ? {
                  ...option,
                  price: Number(pricing.price ?? option.price ?? 0),
                  discountPrice: Number(pricing.discountPrice ?? option.discountPrice ?? 0),
                  sizeOptions: normalizedSizeOptions,
                }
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
          nextPurchaseOptions || [
            {
              type: product.productType || "original",
              label: product.productType === "inspired" ? "Inspired" : "Original",
              sku: product.sku || "",
              price: Number(pricing.price ?? product.price ?? 0),
              discountPrice: Number(pricing.discountPrice ?? product.discountPrice ?? 0),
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
        <section className="admin-shell h-screen overflow-hidden px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto grid h-full max-w-[1600px] gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
            <AdminSidebar activeTab={activeTab} setActiveTab={handleTabChange} onLogout={logout} />

            <div className="scrollbar-hidden min-h-0 space-y-6 overflow-y-auto pr-1">
              <div className="admin-hero-panel">
                <p className="text-xs uppercase tracking-[0.34em] text-[#a8854d]">Dashboard</p>
                <h2 className="mt-3 font-display text-5xl text-[#18130f]">Luxury Commerce Operations</h2>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-[#3b3228]/74">
                  A calmer control room for catalog curation, customer insight, low-stock monitoring, and polished fulfillment.
                </p>
              </div>

              {activeTab === "overview" ? (
                <OverviewTab
                  analytics={analytics}
                  adminOrders={adminOrders}
                  products={products}
                  customerUsers={customerUsers}
                  revenueAnalytics={revenueAnalytics}
                  ordersSummary={ordersSummary}
                  userStatistics={userStatistics}
                  topSellingPerfumes={topSellingPerfumes}
                  lowStockProducts={lowStockProducts}
                  setActiveTab={handleTabChange}
                />
              ) : null}

              {activeTab === "images" ? (
                <ImagesTab
                  heroSlides={heroSlides}
                  setHeroSlides={setHeroSlides}
                  uploadAdminImage={uploadAdminImage}
                  saveHeroSlides={saveHeroSlides}
                  isSavingHero={isSavingHero}
                  legacySectionImage={legacySectionImage}
                  setLegacySectionImage={setLegacySectionImage}
                  saveLegacySectionImage={saveLegacySectionImage}
                  originalCollectionImage={originalCollectionImage}
                  setOriginalCollectionImage={setOriginalCollectionImage}
                  inspiredCollectionImage={inspiredCollectionImage}
                  setInspiredCollectionImage={setInspiredCollectionImage}
                  saveCollectionImages={saveCollectionImages}
                />
              ) : null}

              {activeTab === "categories" ? (
                <CategoriesTab
                  categoryForm={categoryForm}
                  setCategoryForm={setCategoryForm}
                  uploadAdminImage={uploadAdminImage}
                  saveCategoryEntry={saveCategoryEntry}
                  isSavingCategory={isSavingCategory}
                  editingCategoryId={editingCategoryId}
                  resetCategoryForm={resetCategoryForm}
                  categories={categories}
                  setEditingCategoryId={setEditingCategoryId}
                  setActiveTab={handleTabChange}
                  deleteCategory={deleteCategory}
                />
              ) : null}

              {activeTab === "products" ? (
                <ProductsTab products={products} setSelectedProduct={setSelectedProduct} deleteProduct={deleteProduct} />
              ) : null}

              {activeTab === "users" ? (
                <UsersTab
                  customerUsers={customerUsers}
                  openUserSummary={openUserSummary}
                  loadingUserId={loadingUserId}
                  toggleUserBlock={toggleUserBlock}
                  busyUserId={busyUserId}
                  deleteAdminUser={deleteAdminUser}
                />
              ) : null}

              {activeTab === "orders" ? (
                <OrdersTab
                  adminOrders={adminOrders}
                  ordersSummary={ordersSummary}
                  setSelectedOrder={setSelectedOrder}
                  downloadInvoice={downloadInvoice}
                />
              ) : null}

              {activeTab === "reviews" ? (
                <ReviewsTab
                  adminReviews={adminReviews}
                  handleReviewApproval={handleReviewApproval}
                  handleDeleteReview={handleDeleteReview}
                  busyReviewId={busyReviewId}
                />
              ) : null}
            </div>
          </div>

          <UserOrdersModal summary={userSummary} onClose={() => setUserSummary(null)} />
          <InvoiceModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onSaveTracking={saveOrderFulfillment} />
          <ProductInsightsModal
            product={selectedProduct}
            adminOrders={adminOrders}
            onClose={() => setSelectedProduct(null)}
            onSaveStock={saveProductStock}
            isSavingStock={isSavingStock}
          />
        </section>
      )}
    </RouteGuard>
  );
}
