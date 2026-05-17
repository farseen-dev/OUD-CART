import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { ProductCard } from "../components/common/ProductCard";
import { QuickViewModal } from "../components/common/QuickViewModal";
import { StatusView } from "../components/common/StatusView";
import { useStore } from "../contexts/StoreContext";

export function ShopPage() {
  const { products, isBootstrapping } = useStore();
  const [searchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const categories = useMemo(() => ["All", ...new Set(products.map((item) => item.category))], [products]);
  const search = searchParams.get("search")?.toLowerCase() || "";
  const requestedCategory = searchParams.get("category");
  const visibleCategory =
    activeCategory !== "All"
      ? activeCategory
      : requestedCategory && categories.includes(requestedCategory)
        ? requestedCategory
        : "All";

  const filteredProducts = useMemo(
    () => {
      const categoryFiltered =
        visibleCategory === "All" ? products : products.filter((item) => item.category === visibleCategory);
      return search
        ? categoryFiltered.filter(
            (item) =>
              item.name.toLowerCase().includes(search) ||
              item.brand?.toLowerCase().includes(search) ||
              item.category.toLowerCase().includes(search),
          )
        : categoryFiltered;
    },
    [products, search, visibleCategory],
  );

  if (isBootstrapping) {
    return (
      <section className="page-shell py-14">
        <StatusView title="Curating the fragrance floor" copy="Loading the current collection." />
      </section>
    );
  }

  return (
    <section className="page-shell py-14">
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-[11px] uppercase tracking-[0.34em] text-[#c79d63]">Shop</p>
        <h1 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">Explore the collection</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/62 sm:text-base">
          Browse every perfume in a quieter, more minimal catalog view.
        </p>
      </div>
      <div className="mt-10 mb-8 flex flex-wrap justify-center gap-3">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            className={`rounded-full border px-5 py-2.5 text-xs uppercase tracking-[0.24em] transition ${
              visibleCategory === category
                ? "border-[#c79d63] bg-[#c79d63] text-[#120d08]"
                : "border-white/12 bg-transparent text-white/70 hover:border-[#c79d63]/45 hover:text-white"
            }`}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="mb-8 flex items-center justify-between border-y border-white/8 py-4 text-xs uppercase tracking-[0.24em] text-white/45">
        <span>{filteredProducts.length} products</span>
        <span>{categories.length - 1} categories</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {filteredProducts.map((product) => (
          <ProductCard key={product._id} product={product} onQuickView={setSelectedProduct} />
        ))}
      </div>
      {!filteredProducts.length ? (
        <div className="mt-8">
          <StatusView title="No perfumes found" copy="Try another category or update inventory from the admin atelier." />
        </div>
      ) : null}
      <QuickViewModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </section>
  );
}
