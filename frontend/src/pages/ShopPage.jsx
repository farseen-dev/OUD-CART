import { useMemo, useState } from "react";
import { FiGrid, FiLayers, FiStar } from "react-icons/fi";
import { useSearchParams } from "react-router";
import { PageHero } from "../components/common/PageHero";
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
      <PageHero
        eyebrow="Shop"
        title="Explore a collection shaped by oud, amber, rose, and enduring character."
        copy="A darker, more heritage-led catalog with restrained gold accents, composed hierarchy, and a richer fragrance presentation."
        side={
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: FiGrid, label: "Products", value: `${products.length}` },
              { icon: FiLayers, label: "Categories", value: `${categories.length - 1}` },
              { icon: FiStar, label: "Best sellers", value: `${products.filter((item) => item.topSelling).length}` },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="border border-[#ad8451]/14 bg-[rgba(255,255,255,0.02)] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center border border-[#ad8451]/20 bg-[#ad8451]/10 text-[#e5c38f]">
                      <Icon size={16} />
                    </span>
                    <p className="font-display text-3xl text-[#e5c38f]">{item.value}</p>
                  </div>
                  <p className="mt-3 text-xs uppercase tracking-[0.24em] text-white/50">{item.label}</p>
                </div>
              );
            })}
          </div>
        }
      />
      <div className="mb-8 flex flex-wrap gap-3">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            className={visibleCategory === category ? "gold-button" : "ghost-button"}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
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
