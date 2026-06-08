import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowRight, FiBarChart2, FiBox, FiDownload, FiEdit3, FiHeart, FiImage, FiPackage, FiSearch, FiUsers, FiX } from "react-icons/fi";
import { Link } from "react-router";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  CATEGORY_IMAGE_DIMENSIONS,
  HERO_IMAGE_DIMENSIONS,
  NEWSLETTER_IMAGE_DIMENSIONS,
  formatStatusLabel,
  orderStatuses,
} from "../config/adminConfig";
import { formatPrice } from "../../utils/format";

export function OverviewTab({
  analytics,
  adminOrders,
  products,
  customerUsers,
  revenueAnalytics,
  ordersSummary,
  userStatistics,
  topSellingPerfumes,
  lowStockProducts,
  setActiveTab,
}) {
  return (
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
                  <p className="font-display text-4xl text-[#f0d7a1]">{item.value}</p>
                </div>
                <p className="mt-4 text-xs uppercase tracking-[0.26em] text-white/48">{item.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="admin-soft-panel xl:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Revenue Analytics</p>
            <h3 className="mt-3 font-display text-4xl text-[#fff7eb]">Sales charts and revenue movement</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[20px] border border-white/10 bg-white/[0.04] px-4 py-3">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/80">Last 30 days</p>
              <p className="mt-2 font-display text-3xl text-[#fff7eb]">{formatPrice(revenueAnalytics.current30DaysRevenue)}</p>
            </div>
            <div className="rounded-[20px] border border-white/10 bg-white/[0.04] px-4 py-3">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/80">Growth</p>
              <p className="mt-2 font-display text-3xl text-[#fff7eb]">
                {revenueAnalytics.growth >= 0 ? "+" : ""}
                {Math.round(revenueAnalytics.growth)}%
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={revenueAnalytics.months}
                  margin={{ top: 12, right: 8, left: -24, bottom: 8 }}
                >
                  <defs>
                    <linearGradient id="adminRevenueArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f4dfb0" stopOpacity={0.78} />
                      <stop offset="45%" stopColor="#c89b55" stopOpacity={0.34} />
                      <stop offset="100%" stopColor="#8a6528" stopOpacity={0.04} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "rgba(247,241,231,0.52)", fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "rgba(247,241,231,0.4)", fontSize: 11 }}
                    tickFormatter={(value) => formatPrice(value)}
                    width={72}
                  />
                  <Tooltip
                    cursor={{ stroke: "rgba(244,223,176,0.2)", strokeWidth: 1 }}
                    contentStyle={{
                      background: "linear-gradient(180deg, rgba(20,15,11,0.98), rgba(10,8,7,0.98))",
                      border: "1px solid rgba(198,161,91,0.18)",
                      borderRadius: "16px",
                      color: "#f7f1e7",
                      boxShadow: "0 16px 40px rgba(0,0,0,0.28)",
                    }}
                    labelStyle={{ color: "#e5c38f", marginBottom: 4 }}
                    formatter={(value) => [formatPrice(value), "Revenue"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#f0d7a1"
                    strokeWidth={3}
                    fill="url(#adminRevenueArea)"
                    dot={{ r: 4, strokeWidth: 2, fill: "#0b0908", stroke: "#f0d7a1" }}
                    activeDot={{ r: 5, strokeWidth: 2, fill: "#0b0908", stroke: "#f4dfb0" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-4">
            {revenueAnalytics.months.slice(-3).reverse().map((month) => (
              <div key={`${month.key}-summary`} className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">{month.label}</p>
                <p className="mt-2 font-display text-3xl text-[#fff7eb]">{formatPrice(month.revenue)}</p>
                <p className="mt-2 text-sm text-white/58">{month.orders} orders completed</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="admin-soft-panel">
        <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Orders Summary</p>
        <h3 className="mt-3 font-display text-4xl text-[#fff7eb]">Fulfillment snapshot</h3>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {orderStatuses.map((status) => (
            <div key={status} className="admin-row-card flex items-center justify-between p-4">
              <span className="text-sm uppercase tracking-[0.18em] text-white/72">{formatStatusLabel(status)}</span>
              <span className="font-display text-2xl text-[#8a6528]">{ordersSummary.counts[status] || 0}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">Average order value</p>
            <p className="mt-2 font-display text-3xl text-[#fff7eb]">{formatPrice(ordersSummary.averageOrderValue)}</p>
          </div>
          <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">Units sold</p>
            <p className="mt-2 font-display text-3xl text-[#fff7eb]">{ordersSummary.totalUnits}</p>
          </div>
        </div>
      </div>

      <div className="admin-soft-panel">
        <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">User Statistics</p>
        <h3 className="mt-3 font-display text-4xl text-[#fff7eb]">Customer activity</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            { label: "Total users", value: userStatistics.totalCustomers },
            { label: "Active buyers", value: userStatistics.activeCustomers },
            { label: "Repeat customers", value: userStatistics.repeatCustomers },
            { label: "Repeat rate", value: `${userStatistics.repeatRate}%` },
          ].map((item) => (
            <div key={item.label} className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">{item.label}</p>
              <p className="mt-2 font-display text-3xl text-[#fff7eb]">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-soft-panel xl:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Top-Selling Perfumes</p>
            <h3 className="mt-3 font-display text-4xl text-[#fff7eb]">Best performing fragrances</h3>
          </div>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-5">
          {topSellingPerfumes.map((product, index) => (
            <div key={product.key} className="admin-row-card overflow-hidden p-0">
              <div className="aspect-[4/5] overflow-hidden bg-white/[0.04]">
                {product.image ? (
                  <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.24em] text-[#8a6528]/70">
                    No image
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">#{index + 1} top seller</p>
                <h4 className="mt-2 font-display text-2xl text-[#fff7eb]">{product.name}</h4>
                <p className="mt-3 text-sm text-white/58">{product.unitsSold} units sold</p>
                <p className="mt-1 text-sm text-[#8a6528]">{formatPrice(product.revenue)} revenue</p>
              </div>
            </div>
          ))}
          {!topSellingPerfumes.length ? <p className="text-sm text-white/55">No product sales data available yet.</p> : null}
        </div>
      </div>

      <div className="admin-soft-panel">
        <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Catalog Health</p>
        <h3 className="mt-3 font-display text-4xl text-[#fff7eb]">Low Stock</h3>
        <div className="mt-5 space-y-3">
          {lowStockProducts.slice(0, 5).map((product) => (
            <div key={product._id} className="admin-row-card flex items-center justify-between p-4">
              <span className="text-sm text-white/72">{product.name}</span>
              <span className="text-sm text-[#8a6528]">{product.stock} left</span>
            </div>
          ))}
          {!lowStockProducts.length ? <p className="text-sm text-white/55">No low stock products right now.</p> : null}
        </div>
      </div>

      <div className="admin-soft-panel">
        <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Quick Actions</p>
        <h3 className="mt-3 font-display text-4xl text-[#fff7eb]">Admin Flow</h3>
        <div className="mt-5 grid gap-3">
          <Link to="/admin/products/new?tab=products" className="admin-primary-button justify-center">
            Create Product
          </Link>
          <button type="button" className="admin-secondary-button justify-center" onClick={() => setActiveTab("orders")}>
            Manage Orders
          </button>
        </div>
      </div>
    </div>
  );
}

export function ImagesTab({
  heroSlides,
  setHeroSlides,
  uploadAdminImage,
  saveHeroSlides,
  isSavingHero,
  legacySectionImage,
  setLegacySectionImage,
  saveLegacySectionImage,
  originalCollectionImage,
  setOriginalCollectionImage,
  inspiredCollectionImage,
  setInspiredCollectionImage,
  saveCollectionImages,
}) {
  const collectionItems = [
    {
      key: "original",
      label: "Original Collection",
      note: "Homepage card for signature blends.",
      value: originalCollectionImage,
      setValue: setOriginalCollectionImage,
      ratioClassName: "aspect-[5/6]",
      dimension: CATEGORY_IMAGE_DIMENSIONS,
    },
    {
      key: "inspired",
      label: "Inspired Collection",
      note: "Homepage card for alternate edits.",
      value: inspiredCollectionImage,
      setValue: setInspiredCollectionImage,
      ratioClassName: "aspect-[5/6]",
      dimension: CATEGORY_IMAGE_DIMENSIONS,
    },
  ];

  return (
    <div className="grid gap-6">
      <div className="admin-soft-panel">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Media Atelier</p>
            <h3 className="mt-3 font-display text-4xl text-[#fff7eb]">Calmer visual management</h3>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-white/62">
              Update hero slides and homepage artwork from a cleaner layout with more space between controls and previews.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:min-w-[420px]">
            <div className="admin-media-mini-card">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/78">Hero Slides</p>
              <p className="mt-3 font-display text-3xl text-[#fff7eb]">{heroSlides.length}</p>
            </div>
            <div className="admin-media-mini-card">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/78">Legacy Panel</p>
              <p className="mt-3 text-sm font-medium text-white/72">{legacySectionImage ? "Ready" : "Missing"}</p>
            </div>
            <div className="admin-media-mini-card">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/78">Collections</p>
              <p className="mt-3 text-sm font-medium text-white/72">
                {[originalCollectionImage, inspiredCollectionImage].filter(Boolean).length}/2 linked
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-media-panel">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Homepage Hero</p>
            <h3 className="mt-2 font-display text-3xl text-[#fff7eb]">Hero slider scenes</h3>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/62">
              Add up to 4 slides. Each one supports copy plus a dedicated visual for the storefront landing sequence.
            </p>
          </div>
          <p className="rounded-full border border-[#c6a15b]/26 bg-[#c6a15b]/10 px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-[#e5c38f]">
            Recommended: {HERO_IMAGE_DIMENSIONS}
          </p>
        </div>

        <div className="mt-7 grid gap-6">
          {heroSlides.map((slide, index) => (
            <div key={`hero-slide-${index}`} className="admin-media-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/78">Slide {index + 1}</p>
                  <p className="mt-1 text-sm text-white/50">Headline, support line, and art direction.</p>
                </div>
                <button
                  type="button"
                  className="admin-inline-button"
                  onClick={() =>
                    setHeroSlides((current) => (current.length > 1 ? current.filter((_, itemIndex) => itemIndex !== index) : current))
                  }
                >
                  Remove
                </button>
              </div>
              <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_260px]">
                <div className="space-y-3">
                  <input
                    className="field-input admin-media-input"
                    placeholder="Eyebrow"
                    value={slide.eyebrow}
                    onChange={(event) =>
                      setHeroSlides((current) =>
                        current.map((item, itemIndex) => (itemIndex === index ? { ...item, eyebrow: event.target.value } : item)),
                      )
                    }
                  />
                  <input
                    className="field-input admin-media-input"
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
                    className="field-input admin-media-input"
                    placeholder="Subtitle"
                    value={slide.subtitle}
                    onChange={(event) =>
                      setHeroSlides((current) =>
                        current.map((item, itemIndex) => (itemIndex === index ? { ...item, subtitle: event.target.value } : item)),
                      )
                    }
                  />
                  <input
                    className="field-input admin-media-input"
                    placeholder={`Image URL (${HERO_IMAGE_DIMENSIONS})`}
                    value={slide.image}
                    onChange={(event) =>
                      setHeroSlides((current) =>
                        current.map((item, itemIndex) => (itemIndex === index ? { ...item, image: event.target.value } : item)),
                      )
                    }
                  />
                  <label className="admin-action-chip admin-media-upload cursor-pointer">
                    <FiImage size={14} />
                    <span className="ml-2">Upload hero image</span>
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
                </div>
                <div className="admin-media-preview">
                  {slide.image ? (
                    <img src={slide.image} alt={slide.title || `Hero slide ${index + 1}`} className="aspect-[4/5] w-full object-cover" />
                  ) : (
                    <div className="flex aspect-[4/5] items-center justify-center px-6 text-center text-xs uppercase tracking-[0.22em] text-white/45">
                      Preview appears here
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#d8c09b]/24 pt-5">
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() =>
              setHeroSlides((current) => [
                ...current,
                { image: "", eyebrow: "The Essence Of Legacy", title: "", subtitle: "" },
              ].slice(0, 4))
            }
            disabled={heroSlides.length >= 4}
          >
            Add Slide
          </button>
          <button type="button" className="admin-primary-button" onClick={saveHeroSlides} disabled={isSavingHero}>
            {isSavingHero ? "Saving..." : "Save Hero Slider"}
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="admin-media-panel">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Newsletter / Legacy</p>
              <h3 className="mt-2 font-display text-3xl text-[#fff7eb]">Storytelling visual</h3>
              <p className="mt-3 text-sm leading-7 text-white/62">
                Used beside the legacy section on the homepage.
              </p>
            </div>
            <p className="rounded-full border border-[#c6a15b]/26 bg-[#c6a15b]/10 px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-[#e5c38f]">
              {NEWSLETTER_IMAGE_DIMENSIONS}
            </p>
          </div>
          <div className="mt-6 space-y-4">
            <input
              className="field-input admin-media-input"
              placeholder={`Image URL (${NEWSLETTER_IMAGE_DIMENSIONS})`}
              value={legacySectionImage}
              onChange={(event) => setLegacySectionImage(event.target.value)}
            />
            <label className="admin-action-chip admin-media-upload cursor-pointer justify-center">
              <FiImage size={14} />
              <span className="ml-2">Upload image</span>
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
            <div className="admin-media-preview">
              {legacySectionImage ? (
                <img src={legacySectionImage} alt="Legacy section preview" className="aspect-[16/10] w-full object-cover" />
              ) : (
                <div className="flex aspect-[16/10] items-center justify-center px-6 text-center text-xs uppercase tracking-[0.22em] text-white/45">
                  Add a legacy section image
                </div>
              )}
            </div>
          </div>
          <button type="button" className="admin-primary-button mt-6" onClick={saveLegacySectionImage}>
            Save Legacy Image
          </button>
        </div>

        <div className="admin-media-panel">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Collection Cards</p>
              <h3 className="mt-2 font-display text-3xl text-[#fff7eb]">Homepage collection art</h3>
              <p className="mt-3 text-sm leading-7 text-white/62">
                Separate artwork for the Original and Inspired feature cards.
              </p>
            </div>
            <p className="rounded-full border border-[#c6a15b]/26 bg-[#c6a15b]/10 px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-[#e5c38f]">
              {CATEGORY_IMAGE_DIMENSIONS}
            </p>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {collectionItems.map((item) => (
              <div key={item.key} className="admin-media-card">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/78">{item.label}</p>
                <p className="mt-1 text-sm text-white/50">{item.note}</p>
                <input
                  className="field-input admin-media-input mt-4"
                  placeholder={`${item.label} URL (${item.dimension})`}
                  value={item.value}
                  onChange={(event) => item.setValue(event.target.value)}
                />
                <label className="admin-action-chip admin-media-upload mt-3 cursor-pointer justify-center">
                  <FiImage size={14} />
                  <span className="ml-2">Upload image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      try {
                        const uploaded = await uploadAdminImage(file);
                        item.setValue(uploaded.path);
                        toast.success(`${item.label} uploaded`);
                      } catch (error) {
                        toast.error(error.message || `Unable to upload ${item.label.toLowerCase()}`);
                      }
                    }}
                  />
                </label>
                <div className="admin-media-preview mt-4">
                  {item.value ? (
                    <img src={item.value} alt={item.label} className={`${item.ratioClassName} w-full object-cover`} />
                  ) : (
                    <div className={`${item.ratioClassName} flex items-center justify-center px-6 text-center text-xs uppercase tracking-[0.22em] text-white/45`}>
                      Add collection artwork
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="admin-primary-button mt-6" onClick={saveCollectionImages}>
            Save Collection Images
          </button>
        </div>
      </div>
    </div>
  );
}

export function CategoriesTab({
  categoryForm,
  setCategoryForm,
  uploadAdminImage,
  saveCategoryEntry,
  isSavingCategory,
  editingCategoryId,
  resetCategoryForm,
  categories,
  setEditingCategoryId,
  setActiveTab,
  deleteCategory,
}) {
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const openCreateModal = () => {
    resetCategoryForm();
    setIsEditorOpen(true);
  };

  const openEditModal = (item) => {
    setEditingCategoryId(item._id);
    setCategoryForm({
      name: item.name || "",
      description: item.description || "",
      image: item.image || "",
      productType: item.productType || "all",
      sortOrder: Number(item.sortOrder || 0),
      featured: Boolean(item.featured),
    });
    setActiveTab("categories");
    setIsEditorOpen(true);
  };

  const closeEditorModal = () => {
    resetCategoryForm();
    setIsEditorOpen(false);
  };

  return (
    <div className="grid gap-6">
      <div className="admin-soft-panel">
        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Category List</p>
          <div className="flex items-center gap-3">
            <h3 className="mt-2 font-display text-4xl text-[#fff7eb]">Manage Categories</h3>
            <button type="button" className="admin-primary-button" onClick={openCreateModal}>
              Create Category
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {categories.map((item) => (
            <div key={item._id} className="admin-row-card grid gap-4 p-4 lg:grid-cols-[96px_1fr_auto]">
              <img src={item.image || "https://placehold.co/320x400/18130f/f7f0e4?text=Category"} alt={item.name} className="h-24 w-24 rounded-[18px] object-cover" />
              <div>
                <h4 className="font-display text-3xl text-[#fff7eb]">{item.name}</h4>
                <p className="mt-2 text-sm text-white/58">
                  {item.productType} • sort {Number(item.sortOrder || 0)} • {item.featured ? "featured" : "standard"}
                </p>
                {item.description ? <p className="mt-2 text-sm text-white/58">{item.description}</p> : null}
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className="admin-action-chip"
                  onClick={() => openEditModal(item)}
                >
                  <FiEdit3 size={14} />
                  <span className="ml-2">Edit</span>
                </button>
                <button
                  type="button"
                  className="admin-danger-button"
                  onClick={async () => {
                    try {
                      await deleteCategory(item._id);
                      if (editingCategoryId === item._id) {
                        resetCategoryForm();
                      }
                      toast.success("Category deleted");
                    } catch (error) {
                      toast.error(error.message || "Unable to delete category");
                    }
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          {!categories.length ? <p className="text-sm text-white/55">No categories created yet.</p> : null}
        </div>
      </div>

      {isEditorOpen ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 px-4 py-6" onClick={closeEditorModal}>
          <div
            className="flex max-h-[calc(100dvh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-[34px] border border-white/10 bg-[linear-gradient(180deg,rgba(18,14,10,0.98),rgba(9,8,7,0.99))] p-5 text-[#f7f1e7] shadow-[0_24px_70px_rgba(0,0,0,0.34)] sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex shrink-0 items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Category Editor</p>
                <h3 className="mt-3 font-display text-4xl text-[#fff7eb]">{editingCategoryId ? "Edit Category" : "Create Category"}</h3>
                <p className="mt-2 text-sm text-white/58">Create or update category details, image, sorting, and storefront visibility.</p>
              </div>
              <button
                type="button"
                onClick={closeEditorModal}
                className="admin-secondary-button h-11 w-11 shrink-0 rounded-full px-0 py-0"
              >
                <FiX size={15} />
                <span className="sr-only">Close</span>
              </button>
            </div>

            <div className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
              <div className="space-y-5">
                <div className="admin-row-card">
                  <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_180px]">
                    <input
                      className="field-input"
                      placeholder="Category name"
                      value={categoryForm.name}
                      onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))}
                    />
                    <select
                      className="field-input"
                      value={categoryForm.productType}
                      onChange={(event) => setCategoryForm((current) => ({ ...current, productType: event.target.value }))}
                    >
                      <option value="all">All</option>
                      <option value="original">Original</option>
                      <option value="inspired">Inspired</option>
                    </select>
                    <input
                      type="number"
                      className="field-input"
                      placeholder="Sort order"
                      value={categoryForm.sortOrder}
                      onChange={(event) => setCategoryForm((current) => ({ ...current, sortOrder: event.target.value }))}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <label className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-white/72 transition duration-300 hover:border-[#c6a15b]/30 hover:bg-white/[0.08]">
                      <input
                        type="checkbox"
                        checked={categoryForm.featured}
                        onChange={(event) => setCategoryForm((current) => ({ ...current, featured: event.target.checked }))}
                      />
                      <span>Featured category</span>
                    </label>
                  </div>

                  <textarea
                    rows="4"
                    className="field-input mt-4"
                    placeholder="Description"
                    value={categoryForm.description}
                    onChange={(event) => setCategoryForm((current) => ({ ...current, description: event.target.value }))}
                  />
                </div>

                <div className="admin-row-card">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">Category Image</p>
                  <p className="mt-2 text-sm text-white/58">Recommended upload size: {CATEGORY_IMAGE_DIMENSIONS}</p>
                  <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
                    <input
                      className="field-input"
                      placeholder={`Image URL (${CATEGORY_IMAGE_DIMENSIONS})`}
                      value={categoryForm.image}
                      onChange={(event) => setCategoryForm((current) => ({ ...current, image: event.target.value }))}
                    />
                    <label className="admin-action-chip cursor-pointer justify-center">
                      <FiImage size={14} />
                      <span className="ml-2">Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          try {
                            const uploaded = await uploadAdminImage(file);
                            setCategoryForm((current) => ({ ...current, image: uploaded.path }));
                            toast.success("Category image uploaded");
                          } catch (error) {
                            toast.error(error.message || "Unable to upload category image");
                          }
                        }}
                      />
                    </label>
                  </div>

                  {categoryForm.image ? (
                    <div className="mt-4 max-w-sm overflow-hidden rounded-[18px] border border-white/10 bg-white/[0.04] shadow-[0_12px_28px_rgba(0,0,0,0.18)]">
                      <img src={categoryForm.image} alt={categoryForm.name || "Category preview"} className="aspect-[5/6] w-full object-cover" />
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-6 flex shrink-0 flex-wrap gap-3">
              <button
                type="button"
                className="admin-primary-button"
                onClick={async () => {
                  const didSave = await saveCategoryEntry();
                  if (didSave) {
                    setIsEditorOpen(false);
                  }
                }}
                disabled={isSavingCategory}
              >
                {isSavingCategory ? "Saving..." : editingCategoryId ? "Update Category" : "Create Category"}
              </button>
              <button type="button" className="admin-secondary-button" onClick={closeEditorModal}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function ProductsTab({ products, setSelectedProduct, deleteProduct }) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [featuredFilter, setFeaturedFilter] = useState("all");
  const [sortBy, setSortBy] = useState("latest");

  const categoryOptions = useMemo(
    () => ["all", ...new Set(products.map((item) => item.category).filter(Boolean))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return products
      .filter((item) => {
        if (categoryFilter !== "all" && item.category !== categoryFilter) {
          return false;
        }

        if (featuredFilter === "featured" && !item.featured) {
          return false;
        }

        if (featuredFilter === "standard" && item.featured) {
          return false;
        }

        if (!normalizedQuery) {
          return true;
        }

        return [
          item.name,
          item.title,
          item.brand,
          item.category,
          item.sku,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(normalizedQuery));
      })
      .sort((left, right) => {
        if (sortBy === "name-asc") {
          return String(left.name || "").localeCompare(String(right.name || ""));
        }

        if (sortBy === "price-high") {
          return Number(right.price || 0) - Number(left.price || 0);
        }

        if (sortBy === "price-low") {
          return Number(left.price || 0) - Number(right.price || 0);
        }

        if (sortBy === "stock-high") {
          return Number(right.stock || 0) - Number(left.stock || 0);
        }

        if (sortBy === "stock-low") {
          return Number(left.stock || 0) - Number(right.stock || 0);
        }

        return new Date(right.createdAt || 0) - new Date(left.createdAt || 0);
      });
  }, [products, query, categoryFilter, featuredFilter, sortBy]);

  const originalProducts = useMemo(
    () => filteredProducts.filter((item) => item.productType !== "inspired"),
    [filteredProducts],
  );
  const inspiredProducts = useMemo(
    () => filteredProducts.filter((item) => item.productType === "inspired"),
    [filteredProducts],
  );

  const renderProductCard = (item) => (
    <button
      key={item._id}
      type="button"
      onClick={() => setSelectedProduct(item)}
      className="admin-row-card grid w-full gap-4 p-4 text-left lg:grid-cols-[96px_1fr_auto]"
    >
      <img src={item.image} alt={item.name} className="h-24 w-24 rounded-[18px] object-cover" />
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-display text-3xl text-[#fff7eb]">{item.name}</h4>
          <span className="rounded-full border border-[#c6a15b]/18 bg-[#c6a15b]/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[#8a6528]">
            {item.productType === "inspired" ? "Inspired" : "Original"}
          </span>
          {item.featured ? (
            <span className="rounded-full border border-[#1f6a4d]/18 bg-[#1f6a4d]/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[#1f6a4d]">
              Featured
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-sm text-white/58">
          {item.brand} • {item.sku || "No SKU"} • {item.category || "Uncategorized"}
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <span className="text-[#8a6528]">{formatPrice(item.price)}</span>
          <span className="text-white/58">{Number(item.stock || 0)} in stock</span>
        </div>
        <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/42">Click card to view sales and stock</p>
      </div>
      <div className="flex gap-3">
        <Link
          to={`/admin/products/${item._id}/edit?tab=products`}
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
  );

  return (
    <div className="admin-soft-panel">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Products</p>
          <h3 className="mt-2 font-display text-4xl text-[#fff7eb]">Catalog List</h3>
        </div>
        <Link to="/admin/products/new?tab=products" className="admin-primary-button justify-center">
          Create Product
        </Link>
      </div>

      <div className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,0.8fr))]">
        <label className="admin-row-card flex items-center gap-3 px-4 py-3">
          <FiSearch size={16} className="text-[#8a6528]" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, SKU, brand, category"
            className="w-full bg-transparent text-sm text-[#fff7eb] outline-none placeholder:text-white/35"
          />
        </label>

        <select className="field-input" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
          {categoryOptions.map((option) => (
            <option key={option} value={option}>
              {option === "all" ? "All categories" : option}
            </option>
          ))}
        </select>

        <select className="field-input" value={featuredFilter} onChange={(event) => setFeaturedFilter(event.target.value)}>
          <option value="all">All products</option>
          <option value="featured">Featured only</option>
          <option value="standard">Standard only</option>
        </select>

        <select className="field-input" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
          <option value="latest">Sort: Latest</option>
          <option value="name-asc">Sort: Name A-Z</option>
          <option value="price-high">Sort: Price high-low</option>
          <option value="price-low">Sort: Price low-high</option>
          <option value="stock-high">Sort: Stock high-low</option>
          <option value="stock-low">Sort: Stock low-high</option>
        </select>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">Visible products</p>
          <p className="mt-2 font-display text-3xl text-[#fff7eb]">{filteredProducts.length}</p>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">Original section</p>
          <p className="mt-2 font-display text-3xl text-[#fff7eb]">{originalProducts.length}</p>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">Inspired section</p>
          <p className="mt-2 font-display text-3xl text-[#fff7eb]">{inspiredProducts.length}</p>
        </div>
      </div>

      <div className="space-y-8">
        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Original</p>
              <h4 className="mt-2 font-display text-3xl text-[#fff7eb]">Original Catalog</h4>
            </div>
            <p className="text-sm text-white/50">{originalProducts.length} items</p>
          </div>
          <div className="space-y-4">
            {originalProducts.length ? originalProducts.map(renderProductCard) : (
              <div className="admin-row-card p-5 text-sm text-white/50">
                No original products match the current search or filters.
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Inspired</p>
              <h4 className="mt-2 font-display text-3xl text-[#fff7eb]">Inspired Catalog</h4>
            </div>
            <p className="text-sm text-white/50">{inspiredProducts.length} items</p>
          </div>
          <div className="space-y-4">
            {inspiredProducts.length ? inspiredProducts.map(renderProductCard) : (
              <div className="admin-row-card p-5 text-sm text-white/50">
                No inspired products match the current search or filters.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export function UsersTab({ customerUsers, openUserSummary, loadingUserId, toggleUserBlock, busyUserId, deleteAdminUser }) {
  return (
    <div className="admin-soft-panel">
      <div className="mb-5">
        <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Customers</p>
        <h3 className="mt-2 font-display text-4xl text-[#fff7eb]">Manage Customers</h3>
      </div>
      <div className="space-y-4">
        {customerUsers.map((user) => (
          <div key={user._id} className="admin-row-card grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h4 className="font-display text-3xl text-[#fff7eb]">{user.name}</h4>
                <span className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.22em] ${user.isBlocked ? "border border-[#7a1d1d]/20 bg-[#7a1d1d]/10 text-[#8b2323]" : "border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#8a6528]"}`}>
                  {user.isBlocked ? "Blocked" : "Active"}
                </span>
              </div>
              <p className="mt-2 text-sm text-white/58">{user.email}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="admin-action-chip" onClick={() => openUserSummary(user._id)}>
                {loadingUserId === user._id ? "Loading..." : "View Orders"}
              </button>
              <button type="button" className="admin-action-chip" onClick={() => toggleUserBlock(user)} disabled={busyUserId === user._id}>
                {busyUserId === user._id ? "Saving..." : user.isBlocked ? "Unblock User" : "Block User"}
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
  );
}

export function OrdersTab({ adminOrders, ordersSummary, setSelectedOrder, downloadInvoice }) {
  return (
    <div className="admin-soft-panel">
      <div className="mb-5">
        <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Orders</p>
        <h3 className="mt-2 font-display text-4xl text-[#fff7eb]">Order Management</h3>
      </div>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">Capabilities</p>
          <p className="mt-2 text-sm text-white/58">View orders, update status, print invoices, shipping tracking, and refund management.</p>
        </div>
        {orderStatuses.slice(0, 3).map((status) => (
          <div key={status} className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">{formatStatusLabel(status)}</p>
            <p className="mt-2 font-display text-3xl text-[#fff7eb]">{ordersSummary.counts[status] || 0}</p>
          </div>
        ))}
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
              <h4 className="mt-2 font-display text-3xl text-[#fff7eb]">{order.user?.name || order.shippingAddress?.name}</h4>
              <p className="mt-2 text-sm text-white/58">{formatPrice(order.totalAmount || 0)} • {order.orderStatus}</p>
              {order.trackingNumber ? <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/42">Tracking: {order.trackingNumber}</p> : null}
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-[#8a6528]/75">Refund: {formatStatusLabel(order.refundStatus || "none")}</p>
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
  );
}

export function ReviewsTab({ adminReviews, handleReviewApproval, handleDeleteReview, busyReviewId }) {
  return (
    <div className="admin-soft-panel">
      <div className="mb-5">
        <p className="text-xs uppercase tracking-[0.3em] text-[#a8854d]">Reviews</p>
        <h3 className="mt-2 font-display text-4xl text-[#fff7eb]">Review Management</h3>
      </div>
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">Pending approval</p>
          <p className="mt-2 font-display text-3xl text-[#fff7eb]">{adminReviews.filter((review) => review.approvalStatus !== "approved").length}</p>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">Approved reviews</p>
          <p className="mt-2 font-display text-3xl text-[#fff7eb]">{adminReviews.filter((review) => review.approvalStatus === "approved").length}</p>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#8a6528]/72">Moderation</p>
          <p className="mt-2 text-sm text-white/58">Approve genuine reviews and delete spam before they appear publicly.</p>
        </div>
      </div>
      <div className="space-y-4">
        {adminReviews.map((review) => (
          <div key={review._id} className="admin-row-card grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h4 className="font-display text-3xl text-[#fff7eb]">{review.title || "Customer review"}</h4>
                <span className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.22em] ${review.approvalStatus === "approved" ? "border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#8a6528]" : "border border-[#7f622f]/20 bg-[#7f622f]/10 text-[#6e4f1a]"}`}>
                  {formatStatusLabel(review.approvalStatus || "pending")}
                </span>
              </div>
              <p className="mt-2 text-sm text-white/58">
                {(review.user?.name || "Customer")} • {review.product?.title || review.product?.name || "Product"} • {review.rating}/5
              </p>
              <p className="mt-3 text-sm leading-7 text-white/62">{review.comment}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="admin-action-chip"
                onClick={() => handleReviewApproval(review, review.approvalStatus === "approved" ? "pending" : "approved")}
                disabled={busyReviewId === review._id}
              >
                {busyReviewId === review._id ? "Saving..." : review.approvalStatus === "approved" ? "Move To Pending" : "Approve Review"}
              </button>
              <button
                type="button"
                className="admin-danger-button"
                onClick={() => handleDeleteReview(review._id)}
                disabled={busyReviewId === review._id}
              >
                Delete Review
              </button>
            </div>
          </div>
        ))}
        {!adminReviews.length ? <p className="text-sm text-white/55">No reviews available for moderation yet.</p> : null}
      </div>
    </div>
  );
}
