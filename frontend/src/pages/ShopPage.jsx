import { startTransition, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { FiCheck, FiChevronDown, FiGrid, FiList, FiSliders } from "react-icons/fi";
import { Link, useSearchParams } from "react-router";
import { ProductCard } from "../components/common/ProductCard";
import { QuickViewModal } from "../components/common/QuickViewModal";
import { Seo } from "../components/common/Seo";
import { StatusView } from "../components/common/StatusView";
import { useStore } from "../contexts/StoreContext";
import { createPageDescription } from "../utils/seo";

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "best-selling", label: "Best Selling" },
  { value: "most-popular", label: "Most Popular" },
  { value: "price-low-high", label: "Price: Low to High" },
  { value: "price-high-low", label: "Price: High to Low" },
];

const longevityOptions = ["Long Lasting", "Moderate", "Soft"];
function normalizeSearchText(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeCategoryName(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/['’]s fragrance/g, "")
    .replace(/\s+fragrance/g, "")
    .replace(/\s+/g, " ");
}

function getEffectivePrice(product) {
  return Number(product.discountPrice > 0 ? product.discountPrice : product.price || 0);
}

function deriveLongevity(product) {
  const strongestNote = Math.max(...(product.notes || []).map((note) => Number(note.strength || 0)), 0);
  if (product.rating >= 4.8 || strongestNote >= 85) return "Long Lasting";
  if (product.rating >= 4.4 || strongestNote >= 65) return "Moderate";
  return "Soft";
}

function hasSize(product, sizeLabel) {
  return (product.sizeOptions || []).some((option) => option.label === sizeLabel);
}

function FilterBlock({ label, children }) {
  return (
    <div className="border-t border-white/8 pt-5">
      <p className="text-[10px] uppercase tracking-[0.3em] text-white/42">{label}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function clampPrice(value, min, max) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return min;
  return Math.min(max, Math.max(min, numericValue));
}

function formatPriceLabel(value) {
  return `Rs.${Number(value || 0).toLocaleString("en-IN")}`;
}

function LuxurySelect({ value, onChange, options }) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const containerRef = useRef(null);
  const selectedOption = options.find((option) => option.value === value) || options[0];

  useEffect(() => {
    if (!isOpen) return undefined;

    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const estimatedMenuHeight = Math.min(options.length * 44 + 16, 272);
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenUpward(spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow);
    }

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className={`flex w-full items-center justify-between gap-3 rounded-[18px] border px-4 py-3.5 text-left text-sm font-medium text-[#fff7eb] transition ${
          isOpen
            ? "border-[#c79d63]/55 bg-[linear-gradient(180deg,rgba(199,157,99,0.12),rgba(255,255,255,0.03))]"
            : "border-white/10 bg-[rgba(255,255,255,0.02)] hover:border-[#c79d63]/30"
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate">{selectedOption?.label}</span>
        <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
          isOpen
            ? "border-[#c79d63]/35 bg-[#c79d63]/10 text-[#f0d7a1]"
            : "border-white/10 bg-white/[0.03] text-white/45"
        }`}
        >
          <FiChevronDown className={`transition ${isOpen ? "rotate-180" : ""}`} />
        </span>
      </button>

      {isOpen ? (
        <div className={`absolute left-0 right-0 z-30 overflow-hidden rounded-[18px] border border-[#c79d63]/18 bg-[linear-gradient(180deg,rgba(20,15,11,0.98),rgba(11,8,6,0.98))] p-2 shadow-[0_20px_45px_rgba(0,0,0,0.42)] backdrop-blur-xl ${
          openUpward ? "bottom-[calc(100%+0.5rem)]" : "top-[calc(100%+0.5rem)]"
        }`}>
          <div className="max-h-64 space-y-1 overflow-y-auto">
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-[14px] px-3 py-2.5 text-left text-sm transition ${
                    isSelected
                      ? "bg-[#c79d63]/14 text-[#fff7eb]"
                      : "text-white/72 hover:bg-white/[0.04] hover:text-white"
                  }`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <span className="truncate">{option.label}</span>
                  <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-[#c79d63]/35 bg-[#c79d63]/12 text-[#f0d7a1]"
                      : "border-transparent text-transparent"
                  }`}
                  >
                    <FiCheck size={13} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function ShopPage() {
  const { products, categories, isBootstrapping } = useStore();
  const [searchParams] = useSearchParams();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isFiltersOpen, setIsFiltersOpen] = useState(true);
  const [activeSegment, setActiveSegment] = useState(searchParams.get("category") || "all");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [selectedNote, setSelectedNote] = useState("all");
  const [selectedLongevity, setSelectedLongevity] = useState("all");
  const [selectedCollection, setSelectedCollection] = useState("all");
  const [selectedSize, setSelectedSize] = useState("all");
  const [selectedAvailability, setSelectedAvailability] = useState("all");
  const [selectedSort, setSelectedSort] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const deferredPriceRange = useDeferredValue(priceRange);

  const search = normalizeSearchText(searchParams.get("search"));
  const requestedCategory = searchParams.get("category");
  const requestedProductType = searchParams.get("productType");
  const allCategories = useMemo(() => categories.map((item) => item.name), [categories]);
  const brands = useMemo(() => [...new Set(products.map((item) => item.brand).filter(Boolean))].sort(), [products]);
  const noteOptions = useMemo(
    () => [...new Set(products.flatMap((item) => (item.notes || []).map((note) => note.label)).filter(Boolean))].sort(),
    [products],
  );
  const collectionOptions = useMemo(
    () => [...new Set(products.map((item) => item.collectionName).filter(Boolean))].sort(),
    [products],
  );
  const sizeOptions = useMemo(
    () => [...new Set(products.flatMap((item) => (item.sizeOptions || []).map((option) => option.label)).filter(Boolean))].sort(),
    [products],
  );
  const brandSelectOptions = useMemo(
    () => [
      { value: "all", label: "All brands" },
      ...brands.map((brand) => ({ value: brand, label: brand })),
    ],
    [brands],
  );
  const noteSelectOptions = useMemo(
    () => [
      { value: "all", label: "All notes" },
      ...noteOptions.map((note) => ({ value: note, label: note })),
    ],
    [noteOptions],
  );
  const longevitySelectOptions = useMemo(
    () => [
      { value: "all", label: "All longevity" },
      ...longevityOptions.map((option) => ({ value: option, label: option })),
    ],
    [],
  );
  const collectionSelectOptions = useMemo(
    () => [
      { value: "all", label: "All collections" },
      ...collectionOptions.map((collection) => ({ value: collection, label: collection })),
    ],
    [collectionOptions],
  );
  const sizeSelectOptions = useMemo(
    () => [
      { value: "all", label: "All sizes" },
      ...sizeOptions.map((size) => ({ value: size, label: size })),
    ],
    [sizeOptions],
  );
  const availabilitySelectOptions = useMemo(
    () => [
      { value: "all", label: "All availability" },
      { value: "in-stock", label: "In stock" },
      { value: "out-of-stock", label: "Out of stock" },
    ],
    [],
  );
  const sortSelectOptions = useMemo(
    () => sortOptions.map((option) => ({ value: option.value, label: option.label })),
    [],
  );
  const priceBounds = useMemo(() => {
    const prices = products.map(getEffectivePrice).filter((value) => Number.isFinite(value));
    return {
      min: prices.length ? Math.min(...prices) : 0,
      max: prices.length ? Math.max(...prices) : 0,
    };
  }, [products]);

  const catalogSegments = useMemo(
    () => [
      { value: "all", label: "All" },
      { value: "men", label: "Men" },
      { value: "women", label: "Women" },
      { value: "original", label: "Original Perfumes" },
      { value: "inspired", label: "Inspired Perfumes" },
    ],
    [],
  );

  const searchableProducts = useMemo(
    () =>
      products.map((product) => ({
        ...product,
        searchIndex: [
          product.name,
          product.title,
          product.brand,
          product.category,
          product.collectionName,
          product.description,
          ...(product.notes || []).map((note) => note.label),
        ]
          .map(normalizeSearchText)
          .filter(Boolean)
          .join(" "),
      })),
    [products],
  );

  useEffect(() => {
    if (requestedProductType === "original" || requestedProductType === "inspired") {
      setActiveSegment(requestedProductType);
      return;
    }
    if (requestedCategory) {
      setActiveSegment(requestedCategory);
      return;
    }
    setActiveSegment("all");
  }, [requestedCategory, requestedProductType]);

  const resetFilters = () => {
    setActiveSegment(requestedProductType || requestedCategory || "all");
    setSelectedBrand("all");
    setSelectedNote("all");
    setSelectedLongevity("all");
    setSelectedCollection("all");
    setSelectedSize("all");
    setSelectedAvailability("all");
    setSelectedSort("newest");
    setPriceRange({ min: "", max: "" });
  };

  const filteredProducts = useMemo(() => {
    const requestedSegment =
      requestedProductType === "original" || requestedProductType === "inspired"
        ? requestedProductType
        : requestedCategory;
    const visibleSegment = activeSegment === "all" && requestedSegment ? requestedSegment : activeSegment;
    const minPrice = deferredPriceRange.min === "" ? priceBounds.min : Number(deferredPriceRange.min);
    const maxPrice = deferredPriceRange.max === "" ? priceBounds.max : Number(deferredPriceRange.max);

    const matched = searchableProducts.filter((product) => {
      const matchesSearch = !search || product.searchIndex.includes(search);
      const matchesSegment =
        visibleSegment === "all"
        || (
          allCategories.includes(visibleSegment)
          && normalizeCategoryName(product.category) === normalizeCategoryName(visibleSegment)
        )
        || (visibleSegment === "original" && (product.productType === "original" || product.originalPerfume))
        || (visibleSegment === "inspired" && (product.productType === "inspired" || product.inspiredPerfume))
        || product.gender === visibleSegment;
      const matchesBrand = selectedBrand === "all" || product.brand === selectedBrand;
      const matchesNote = selectedNote === "all" || (product.notes || []).some((note) => note.label === selectedNote);
      const matchesLongevity = selectedLongevity === "all" || deriveLongevity(product) === selectedLongevity;
      const matchesCollection = selectedCollection === "all" || product.collectionName === selectedCollection;
      const matchesSize = selectedSize === "all" || hasSize(product, selectedSize);
      const matchesAvailability =
        selectedAvailability === "all"
        || (selectedAvailability === "in-stock" && Number(product.stock || 0) > 0)
        || (selectedAvailability === "out-of-stock" && Number(product.stock || 0) <= 0);
      const price = getEffectivePrice(product);
      const matchesPrice = price >= minPrice && price <= maxPrice;

      return (
        matchesSearch
        && matchesSegment
        && matchesBrand
        && matchesNote
        && matchesLongevity
        && matchesCollection
        && matchesSize
        && matchesAvailability
        && matchesPrice
      );
    });

    return matched.sort((first, second) => {
      if (selectedSort === "price-low-high") return getEffectivePrice(first) - getEffectivePrice(second);
      if (selectedSort === "price-high-low") return getEffectivePrice(second) - getEffectivePrice(first);
      if (selectedSort === "best-selling") {
        return Number(second.topSelling) - Number(first.topSelling) || second.reviewsCount - first.reviewsCount;
      }
      if (selectedSort === "most-popular") {
        return (Number(second.wishlistCount || 0) + Number(second.reviewsCount || 0)) - (Number(first.wishlistCount || 0) + Number(first.reviewsCount || 0));
      }
      const firstDate = first.createdAt ? new Date(first.createdAt).getTime() : 0;
      const secondDate = second.createdAt ? new Date(second.createdAt).getTime() : 0;
      return Number(second.newArrival) - Number(first.newArrival) || secondDate - firstDate;
    });
  }, [
    activeSegment,
    allCategories,
    deferredPriceRange.max,
    deferredPriceRange.min,
    priceBounds.max,
    priceBounds.min,
    requestedCategory,
    requestedProductType,
    search,
    searchableProducts,
    selectedAvailability,
    selectedBrand,
    selectedCollection,
    selectedLongevity,
    selectedNote,
    selectedSize,
    selectedSort,
  ]);

  useEffect(() => {
    startTransition(() => setCurrentPage(1));
  }, [
    activeSegment,
    selectedBrand,
    selectedNote,
    selectedLongevity,
    selectedCollection,
    selectedSize,
    selectedAvailability,
    selectedSort,
    deferredPriceRange.min,
    deferredPriceRange.max,
    search,
  ]);

  const pageSize = viewMode === "grid" ? 8 : 4;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const currentProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  if (isBootstrapping) {
    return (
      <section className="page-shell py-14">
        <StatusView title="Curating the fragrance floor" copy="Loading the current collection." />
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden pb-16 pt-8 sm:pb-20">
      <Seo
        title="Shop Perfumes"
        description={createPageDescription(`Browse ${filteredProducts.length} luxury fragrances with filters for category, brand, notes, longevity, and price.`)}
        canonicalPath="/shop"
      />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(155,109,39,0.16),transparent_30%),radial-gradient(circle_at_80%_12%,rgba(139,88,28,0.14),transparent_22%),linear-gradient(180deg,#050403_0%,#090705_55%,#050403_100%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.28) 0.6px, transparent 0.6px)", backgroundSize: "16px 16px" }} />

      <div className="page-shell relative">
        <div className="border-b border-white/8 pb-5 text-sm text-white/50">
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/" className="transition hover:text-white">Home</Link>
            <span>/</span>
            <span>Shop</span>
            {activeSegment !== "all" ? (
              <>
                <span>/</span>
                <span className="text-[#fff7eb]">{catalogSegments.find((item) => item.value === activeSegment)?.label || activeSegment}</span>
              </>
            ) : null}
          </div>
        </div>

        <div className="mt-10 grid gap-10 xl:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="h-fit xl:sticky xl:top-32">
            <div className="relative overflow-visible rounded-[28px] border border-[#ad8451]/14 bg-[linear-gradient(180deg,rgba(18,14,11,0.84),rgba(10,8,6,0.92))] shadow-[0_24px_70px_rgba(0,0,0,0.22)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-4 px-5 py-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.34em] text-[#c79d63]">Filters</p>
                  <h2 className="mt-2 font-display text-3xl text-[#fff7eb]">Refine Results</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-[10px] uppercase tracking-[0.24em] text-[#d9b57a] transition hover:text-white"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFiltersOpen((current) => !current)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/72 transition hover:border-[#c79d63]/45 hover:text-white xl:hidden"
                  >
                    <FiSliders size={17} />
                  </button>
                </div>
              </div>

              <div className={`${isFiltersOpen ? "block" : "hidden"} border-t border-white/8 px-5 pb-5 xl:block`}>
                <div className="space-y-5 pt-5">
                  <FilterBlock label="Category">
                    <div className="flex flex-wrap gap-2.5">
                      {catalogSegments.map((segment) => (
                        <button
                          key={segment.value}
                          type="button"
                          onClick={() => setActiveSegment(segment.value)}
                          className={`rounded-full border px-4 py-2 text-[11px] transition ${
                            activeSegment === segment.value
                              ? "border-[#c79d63] bg-[#c79d63] text-[#120d08]"
                              : "border-white/10 bg-[rgba(255,255,255,0.02)] text-white/72 hover:border-[#c79d63]/40 hover:text-white"
                          }`}
                        >
                          {segment.label}
                        </button>
                      ))}
                    </div>
                  </FilterBlock>

                  <FilterBlock label="Price">
                    <div className="space-y-4 rounded-[20px] border border-white/10 bg-[rgba(255,255,255,0.02)] p-4">
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="number"
                          min={priceBounds.min}
                          max={priceBounds.max}
                          value={priceRange.min}
                          onChange={(event) => {
                            const nextMin = event.target.value;
                            setPriceRange((current) => {
                              if (nextMin === "") return { ...current, min: "" };
                              const safeMin = clampPrice(nextMin, priceBounds.min, current.max === "" ? priceBounds.max : Number(current.max));
                              return { ...current, min: String(safeMin) };
                            });
                          }}
                          placeholder={`Min ${formatPriceLabel(priceBounds.min)}`}
                          className="field-input rounded-[16px] border border-white/10 bg-transparent px-4 py-3 text-sm text-[#fff7eb] placeholder:text-white/28"
                        />
                        <input
                          type="number"
                          min={priceBounds.min}
                          max={priceBounds.max}
                          value={priceRange.max}
                          onChange={(event) => {
                            const nextMax = event.target.value;
                            setPriceRange((current) => {
                              if (nextMax === "") return { ...current, max: "" };
                              const safeMax = clampPrice(nextMax, current.min === "" ? priceBounds.min : Number(current.min), priceBounds.max);
                              return { ...current, max: String(safeMax) };
                            });
                          }}
                          placeholder={`Max ${formatPriceLabel(priceBounds.max)}`}
                          className="field-input rounded-[16px] border border-white/10 bg-transparent px-4 py-3 text-sm text-[#fff7eb] placeholder:text-white/28"
                        />
                      </div>

                      <div className="space-y-3">
                        <input
                          type="range"
                          min={priceBounds.min}
                          max={priceBounds.max}
                          value={priceRange.min === "" ? priceBounds.min : Number(priceRange.min)}
                          onChange={(event) => {
                            const nextMin = clampPrice(
                              event.target.value,
                              priceBounds.min,
                              priceRange.max === "" ? priceBounds.max : Number(priceRange.max),
                            );
                            setPriceRange((current) => ({ ...current, min: String(nextMin) }));
                          }}
                          className="w-full accent-[#c79d63]"
                        />
                        <input
                          type="range"
                          min={priceBounds.min}
                          max={priceBounds.max}
                          value={priceRange.max === "" ? priceBounds.max : Number(priceRange.max)}
                          onChange={(event) => {
                            const nextMax = clampPrice(
                              event.target.value,
                              priceRange.min === "" ? priceBounds.min : Number(priceRange.min),
                              priceBounds.max,
                            );
                            setPriceRange((current) => ({ ...current, max: String(nextMax) }));
                          }}
                          className="w-full accent-[#c79d63]"
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs text-white/50">
                        <span>{formatPriceLabel(priceRange.min === "" ? priceBounds.min : priceRange.min)}</span>
                        <span>{formatPriceLabel(priceRange.max === "" ? priceBounds.max : priceRange.max)}</span>
                      </div>
                    </div>
                  </FilterBlock>

                  <FilterBlock label="Brand">
                    <LuxurySelect value={selectedBrand} onChange={setSelectedBrand} options={brandSelectOptions} />
                  </FilterBlock>

                  <FilterBlock label="Fragrance Notes">
                    <LuxurySelect value={selectedNote} onChange={setSelectedNote} options={noteSelectOptions} />
                  </FilterBlock>

                  <FilterBlock label="Longevity">
                    <LuxurySelect value={selectedLongevity} onChange={setSelectedLongevity} options={longevitySelectOptions} />
                  </FilterBlock>

                  <FilterBlock label="Collection">
                    <LuxurySelect value={selectedCollection} onChange={setSelectedCollection} options={collectionSelectOptions} />
                  </FilterBlock>

                  <FilterBlock label="Size">
                    <LuxurySelect value={selectedSize} onChange={setSelectedSize} options={sizeSelectOptions} />
                  </FilterBlock>

                  <FilterBlock label="Availability">
                    <LuxurySelect value={selectedAvailability} onChange={setSelectedAvailability} options={availabilitySelectOptions} />
                  </FilterBlock>
                </div>
              </div>
            </div>
          </aside>

          <div className="flex min-w-0 flex-col xl:min-h-full">
            <div className="flex flex-wrap items-center justify-end gap-3 border-b border-white/8 pb-5">
              <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
                <div className="min-w-[220px]">
                  <LuxurySelect value={selectedSort} onChange={setSelectedSort} options={sortSelectOptions} />
                </div>
                <div className="inline-flex overflow-hidden rounded-full border border-white/10 bg-[rgba(255,255,255,0.02)]">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`inline-flex h-11 w-11 items-center justify-center transition ${viewMode === "grid" ? "bg-[#c79d63]/16 text-[#f0d7a1]" : "text-white/58 hover:text-white"}`}
                  >
                    <FiGrid size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`inline-flex h-11 w-11 items-center justify-center transition ${viewMode === "list" ? "bg-[#c79d63]/16 text-[#f0d7a1]" : "text-white/58 hover:text-white"}`}
                  >
                    <FiList size={17} />
                  </button>
                </div>
              </div>
            </div>

            <div className={`mt-8 ${viewMode === "grid" ? "grid gap-x-8 gap-y-10 md:grid-cols-2 xl:grid-cols-4" : "grid gap-6"}`}>
              {currentProducts.map((product) => (
                <ProductCard key={product._id} product={product} onQuickView={setSelectedProduct} viewMode={viewMode} />
              ))}
            </div>

            {!filteredProducts.length ? (
              <div className="mt-10">
                <StatusView title="No perfumes found" copy="Try another filter combination or reset the catalog controls." />
              </div>
            ) : null}

            {filteredProducts.length ? (
              <div className="mt-auto flex flex-wrap items-center justify-center gap-3 pt-12">
                <button
                  type="button"
                  onClick={() => setCurrentPage((current) => Math.max(1, current - 1))}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[rgba(255,255,255,0.02)] text-white/62 transition hover:border-[#c79d63]/35 hover:text-white"
                >
                  {"<"}
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).slice(0, 6).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`inline-flex h-11 min-w-11 items-center justify-center rounded-full border px-4 text-sm transition ${
                      currentPage === page
                        ? "border-[#c79d63] bg-[#c79d63] text-[#120d08]"
                        : "border-white/10 bg-[rgba(255,255,255,0.02)] text-white/72 hover:border-[#c79d63]/35 hover:text-white"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCurrentPage((current) => Math.min(totalPages, current + 1))}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[rgba(255,255,255,0.02)] text-white/62 transition hover:border-[#c79d63]/35 hover:text-white"
                >
                  {">"}
                </button>
              </div>
            ) : null}
          </div>
        </div>

      </div>

      <QuickViewModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </section>
  );
}
