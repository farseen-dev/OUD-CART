import { Link } from "react-router";
import { PageHero } from "../components/common/PageHero";
import { ProductCard } from "../components/common/ProductCard";
import { StatusView } from "../components/common/StatusView";
import { useStore } from "../contexts/StoreContext";

export function WishlistPage() {
  const { products, wishlist } = useStore();
  const items = products.filter((product) => wishlist.includes(product._id));

  return (
    <section className="page-shell py-14">
      <PageHero
        eyebrow="Wishlist"
        title="Saved fragrances waiting for the right moment."
        copy="A premium shortlist for bottles you want to revisit, compare, and move into cart when the ritual feels right."
      />
      {items.length ? (
        <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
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
