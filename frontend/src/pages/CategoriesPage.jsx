import { Link } from "react-router";
import { Seo } from "../components/common/Seo";
import { StatusView } from "../components/common/StatusView";
import { useStore } from "../contexts/StoreContext";

function normalizeCategoryName(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/['’]s fragrance/g, "")
    .replace(/\s+fragrance/g, "")
    .replace(/\s+/g, " ");
}

export function CategoriesPage() {
  const { products, categories } = useStore();
  const visibleCategories = categories.map((category) => {
    const items = products.filter(
      (product) => normalizeCategoryName(product.category) === normalizeCategoryName(category.name),
    );
    return {
      ...category,
      count: items.length,
      image: category.image || items[0]?.image || "",
    };
  });

  return (
    <section className="page-shell py-14">
      <Seo
        title="Perfume Categories"
        description="Explore fragrance families and curated perfume categories to find your next signature scent faster."
        canonicalPath="/categories"
      />
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-[11px] uppercase tracking-[0.34em] text-[#c79d63]">Categories</p>
        <h1 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">Shop by fragrance family</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/62 sm:text-base">
          Simple category groups to help customers find the right collection faster.
        </p>
      </div>
      {visibleCategories.length ? (
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleCategories.map((category) => (
            <Link
              key={category._id}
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
      ) : (
        <div className="mt-10">
          <StatusView title="No categories available" copy="Create categories from the admin panel to display them here." />
        </div>
      )}
    </section>
  );
}
