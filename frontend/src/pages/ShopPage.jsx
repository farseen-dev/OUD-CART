import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { useSearchParams } from "react-router";
import { ProductCard } from "../components/common/ProductCard";
import { QuickViewModal } from "../components/common/QuickViewModal";
import { Seo } from "../components/common/Seo";
import { StatusView } from "../components/common/StatusView";
import { useStore } from "../contexts/StoreContext";
import { createPageDescription } from "../utils/seo";

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "best-selling", label: "Best selling" },
  { value: "most-popular", label: "Most popular" },
  { value: "price-low-high", label: "Price low to high" },
  { value: "price-high-low", label: "Price high to low" },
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
  if (product.rating >= 4.8 || strongestNote >= 85) {
    return "Long Lasting";
  }
  if (product.rating >= 4.4 || strongestNote >= 65) {
    return "Moderate";
  }
  return "Soft";
}

function hasSize(product, sizeLabel) {
  return (product.sizeOptions || []).some((option) => option.label === sizeLabel);
}

export function ShopPage() {
  const { products, categories, isBootstrapping } = useStore();
  const [searchParams] = useSearchParams();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [activeSegment, setActiveSegment] = useState(searchParams.get("category") || "all");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [selectedNote, setSelectedNote] = useState("all");
  const [selectedLongevity, setSelectedLongevity] = useState("all");
  const [selectedCollection, setSelectedCollection] = useState("all");
  const [selectedSize, setSelectedSize] = useState("all");
  const [selectedAvailability, setSelectedAvailability] = useState("all");
  const [selectedSort, setSelectedSort] = useState("newest");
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
      ...allCategories.map((category) => ({ value: category, label: category })),
      { value: "original", label: "Original Perfumes" },
      { value: "inspired", label: "Inspired Perfumes" },
    ],
    [allCategories],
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
      if (selectedSort === "price-low-high") {
        return getEffectivePrice(first) - getEffectivePrice(second);
      }
      if (selectedSort === "price-high-low") {
        return getEffectivePrice(second) - getEffectivePrice(first);
      }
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

  if (isBootstrapping) {
    return (
      <section className="page-shell py-14">
        <StatusView title="Curating the fragrance floor" copy="Loading the current collection." />
      </section>
    );
  }

  return (
    <section className="py-14 sm:py-16">
      <Seo
        title="Shop Perfumes"
        description={createPageDescription(`Browse ${filteredProducts.length} luxury fragrances with filters for category, brand, notes, longevity, and price.`)}
        canonicalPath="/shop"
      />
      <div className="page-shell">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-[11px] uppercase tracking-[0.34em] text-[#c79d63]">Shop</p>
          <h1 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">Product Catalog</h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-white/62 sm:text-base">
            Browse the catalog with focused fragrance filters, category shortcuts, and sorting designed to make discovery feel effortless.
          </p>
        </div>

        <div className="mt-12 grid gap-8 xl:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="h-fit xl:sticky xl:top-32">
            <div className="border border-white/10 bg-[rgba(255,255,255,0.02)]">
              <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.32em] text-[#c79d63]">Filters</p>
                  <h2 className="mt-1 text-sm uppercase tracking-[0.2em] text-white/72">Refine results</h2>
                </div>
                <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                      setActiveSegment(requestedProductType || requestedCategory || "all");
                      setSelectedBrand("all");
                      setSelectedNote("all");
                      setSelectedLongevity("all");
                      setSelectedCollection("all");
                      setSelectedSize("all");
                      setSelectedAvailability("all");
                      setSelectedSort("newest");
                      setPriceRange({ min: "", max: "" });
                    }}
                    className="text-[10px] uppercase tracking-[0.24em] text-[#d9b57a] transition hover:text-white"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFiltersOpen((current) => !current)}
                    aria-label={isFiltersOpen ? "Hide filters" : "Show filters"}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/72 transition hover:border-[#c79d63]/45 hover:text-white"
                  >
                    {isFiltersOpen ? <FiChevronUp size={18} /> : <FiChevronDown size={18} />}
                  </button>
                </div>
              </div>

              {isFiltersOpen ? (
                <div className="border-t border-white/8 px-4 pb-4 sm:px-5 sm:pb-5">
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Categories</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {catalogSegments.map((segment) => (
                          <button
                            key={segment.value}
                            type="button"
                            onClick={() => setActiveSegment(segment.value)}
                            className={`rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] transition ${
                              activeSegment === segment.value
                                || (activeSegment === "all" && requestedCategory === segment.value)
                                || (activeSegment === "all" && requestedProductType === segment.value)
                                ? "border-[#c79d63] bg-[#c79d63] text-[#120d08]"
                                : "border-white/10 text-white/70 hover:border-[#c79d63]/45 hover:text-white"
                            }`}
                          >
                            {segment.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Sorting</p>
                      <select
                        className="field-input mt-3"
                        value={selectedSort}
                        onChange={(event) => setSelectedSort(event.target.value)}
                      >
                        {sortOptions.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Price</p>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <input
                          type="number"
                          min={priceBounds.min}
                          max={priceBounds.max}
                          value={priceRange.min}
                          onChange={(event) => setPriceRange((current) => ({ ...current, min: event.target.value }))}
                          placeholder={`Min ${priceBounds.min}`}
                          className="field-input"
                        />
                        <input
                          type="number"
                          min={priceBounds.min}
                          max={priceBounds.max}
                          value={priceRange.max}
                          onChange={(event) => setPriceRange((current) => ({ ...current, max: event.target.value }))}
                          placeholder={`Max ${priceBounds.max}`}
                          className="field-input"
                        />
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Brand</p>
                      <select className="field-input mt-3" value={selectedBrand} onChange={(event) => setSelectedBrand(event.target.value)}>
                        <option value="all">All brands</option>
                        {brands.map((brand) => (
                          <option key={brand} value={brand}>{brand}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Fragrance Notes</p>
                      <select className="field-input mt-3" value={selectedNote} onChange={(event) => setSelectedNote(event.target.value)}>
                        <option value="all">All notes</option>
                        {noteOptions.map((note) => (
                          <option key={note} value={note}>{note}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Longevity</p>
                      <select className="field-input mt-3" value={selectedLongevity} onChange={(event) => setSelectedLongevity(event.target.value)}>
                        <option value="all">All longevity</option>
                        {longevityOptions.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Collection</p>
                      <select className="field-input mt-3" value={selectedCollection} onChange={(event) => setSelectedCollection(event.target.value)}>
                        <option value="all">All collections</option>
                        {collectionOptions.map((collection) => (
                          <option key={collection} value={collection}>{collection}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Size</p>
                      <select className="field-input mt-3" value={selectedSize} onChange={(event) => setSelectedSize(event.target.value)}>
                        <option value="all">All sizes</option>
                        {sizeOptions.map((size) => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Availability</p>
                      <select className="field-input mt-3" value={selectedAvailability} onChange={(event) => setSelectedAvailability(event.target.value)}>
                        <option value="all">All availability</option>
                        <option value="in-stock">In stock</option>
                        <option value="out-of-stock">Out of stock</option>
                      </select>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </aside>

          <div className="min-w-0">
            <div className="border-y border-white/8 py-4 text-[10px] uppercase tracking-[0.24em] text-white/45">
              Showing {filteredProducts.length} fragrances
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product._id} product={product} onQuickView={setSelectedProduct} />
              ))}
            </div>

            {!filteredProducts.length ? (
              <div className="mt-8">
                <StatusView title="No perfumes found" copy="Try another filter combination or reset the catalog controls." />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <QuickViewModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </section>
  );
}
