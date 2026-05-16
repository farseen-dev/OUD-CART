import { useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { useStore } from "../../contexts/StoreContext";
import { ProductCard } from "../common/ProductCard";
import { QuickViewModal } from "../common/QuickViewModal";
import { SectionHeading } from "../common/SectionHeading";

export function FeaturedProductsSection() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { featuredProducts } = useStore();

  return (
    <section id="featured" className="page-shell py-24">
      <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-end">
        <SectionHeading
          eyebrow="Featured Perfumes"
          title="A sharper product gallery with cleaner hierarchy and quieter luxury."
          copy="The cards now behave more like premium editorial tiles instead of standard commerce boxes."
        />
        <div className="dashboard-panel mesh-card" data-rotate-in>
          <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Design Direction</p>
          <p className="mt-4 text-sm leading-8 text-white/64">
            Hover states are more focused, actions are cleaner, and the product rhythm feels less like a generic store grid.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-[#f0d7a1]">
            Curated surface system
            <FiArrowRight size={14} />
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
        {featuredProducts.map((product) => (
          <div key={product._id} data-reveal>
            <ProductCard product={product} onQuickView={setSelectedProduct} />
          </div>
        ))}
      </div>
      <QuickViewModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </section>
  );
}
