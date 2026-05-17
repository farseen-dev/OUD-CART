import { Link } from "react-router";
import { ProductCard } from "../components/common/ProductCard";
import { StatusView } from "../components/common/StatusView";
import { useStore } from "../contexts/StoreContext";

export function WishlistPage() {
  const { products, wishlist } = useStore();
  const items = products.filter((product) => wishlist.includes(product._id));

  return (
    <section className="page-shell py-14">
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-[11px] uppercase tracking-[0.34em] text-[#c79d63]">Wishlist</p>
        <h1 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">Saved fragrances</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/62 sm:text-base">
          A simple shortlist for bottles you want to revisit before moving them into cart.
        </p>
      </div>
      {items.length ? (
        <>
          <div className="mt-8 mb-8 flex items-center justify-between border-y border-white/8 py-4 text-xs uppercase tracking-[0.24em] text-white/45">
            <span>{items.length} saved</span>
            <span>Wishlist</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
          </div>
        </>
      ) : (
        <StatusView
          title="Your wishlist is empty"
          copy="Save perfumes from the shop to build your private fragrance archive."
          action={<Link to="/shop" className="gold-button">Explore Shop</Link>}
        />
      )}
    </section>
  );
}
