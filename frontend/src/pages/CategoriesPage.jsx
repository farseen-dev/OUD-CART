import { Link } from "react-router";
import { PageHero } from "../components/common/PageHero";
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
      <PageHero
        eyebrow="Categories"
        title="Curated fragrance worlds spanning original maisons and inspired signatures."
        copy="Browse the catalog through perfume families that feel more like editorial collections than utility filters."
      />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <Link key={category.name} to={`/shop?category=${encodeURIComponent(category.name)}`} className="luxury-card group overflow-hidden">
            <div className="relative h-72 overflow-hidden">
              <img
                src={category.image}
                alt={category.name}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.72))]" />
            </div>
            <div className="p-6">
              <p className="text-xs uppercase tracking-[0.32em] text-[#c6a15b]">{category.productType || "collection"}</p>
              <h2 className="mt-3 font-display text-4xl">{category.name}</h2>
              <p className="mt-3 text-sm text-white/60">{category.count} products</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
