import { Link } from "react-router";
import { useStore } from "../contexts/StoreContext";

export function CategoriesPage() {
  const { products } = useStore();
  const categories = [...new Set(products.map((product) => product.category))].map((name) => {
    const items = products.filter((product) => product.category === name);
    return {
      name,
      count: items.length,
      image: items[0]?.image,
      productType: items[0]?.productType,
    };
  });

  return (
    <section className="page-shell py-14">
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-[11px] uppercase tracking-[0.34em] text-[#c79d63]">Categories</p>
        <h1 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">Shop by fragrance family</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/62 sm:text-base">
          Simple category groups to help customers find the right collection faster.
        </p>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.name}
            to={`/shop?category=${encodeURIComponent(category.name)}`}
            className="group border border-white/10 bg-[rgba(255,255,255,0.02)] p-6 transition hover:border-[#c79d63]/28 hover:bg-[rgba(255,255,255,0.04)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#c79d63]">{category.productType || "collection"}</p>
                <h2 className="mt-3 font-display text-3xl text-[#fff7eb]">{category.name}</h2>
              </div>
              <span className="text-sm text-white/45">{String(category.count).padStart(2, "0")}</span>
            </div>
            <p className="mt-8 text-sm text-white/58">View {category.count} products</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
