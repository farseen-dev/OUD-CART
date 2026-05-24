import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { Link } from "react-router";
import {
  FiAward,
  FiClock,
  FiDroplet,
  FiFeather,
  FiUser,
  FiWind,
} from "react-icons/fi";
import { ProductCard } from "../components/common/ProductCard";
import { QuickViewModal } from "../components/common/QuickViewModal";
import { Seo } from "../components/common/Seo";
import { useStore } from "../contexts/StoreContext";
import { useScrollAnimations } from "../hooks/useScrollAnimations";

const craftsmanshipPoints = [
  {
    icon: FiAward,
    title: "Rare & Precious",
    copy: "We source the richest ouds, resins, and woods from treasured regions.",
  },
  {
    icon: FiFeather,
    title: "Expertly Crafted",
    copy: "Every bottle is blended with patience, ceremony, and perfumer discipline.",
  },
  {
    icon: FiDroplet,
    title: "Natural & Pure",
    copy: "Made with refined ingredients and uncompromising attention to balance.",
  },
  {
    icon: FiClock,
    title: "Timeless Quality",
    copy: "Built for depth, longevity, and a presence that lingers with grace.",
  },
];

const experiencePoints = [
  {
    icon: FiClock,
    title: "Long Lasting",
    copy: "Crafted for all-day performance and a memorable dry-down.",
  },
  {
    icon: FiUser,
    title: "Uniquely You",
    copy: "Rich, composed signatures with unmistakable character.",
  },
  {
    icon: FiAward,
    title: "Traditional Luxury",
    copy: "A house language built on heritage, ritual, and refinement.",
  },
  {
    icon: FiWind,
    title: "Memorable Impression",
    copy: "A lasting trail designed to feel elegant rather than loud.",
  },
];

function ProductShowcaseSection({ eyebrow, title, copy, products, viewAllTo = "/shop", query = "", onQuickView }) {
  if (!products.length) {
    return null;
  }

  return (
    <section className="bg-[#050403] py-18 sm:py-20">
      <div className="page-shell">
        <div className="flex flex-col gap-4 border-b border-white/8 pb-7 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.42em] text-[#c79d63]">{eyebrow}</p>
            <h2 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">{title}</h2>
            {copy ? <p className="mt-4 text-sm leading-7 text-white/58 sm:text-base">{copy}</p> : null}
          </div>
          <Link
            to={query ? `${viewAllTo}?${query}` : viewAllTo}
            className="inline-flex text-xs uppercase tracking-[0.28em] text-[#d9b57a] transition hover:text-white"
          >
            View All
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} onQuickView={onQuickView} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  const scope = useRef(null);
  useScrollAnimations(scope);
  const { featuredProducts, bestSellers, products, categories, subscribeNewsletter, homeConfig } = useStore();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const showcaseProducts = useMemo(
    () => (featuredProducts.length ? featuredProducts.slice(0, 4) : products.slice(0, 4)),
    [featuredProducts, products],
  );
  const newArrivals = useMemo(
    () => products.filter((product) => product.newArrival).slice(0, 4),
    [products],
  );
  const originalProducts = useMemo(
    () =>
      products
        .filter((product) => product.productType === "original" || product.originalPerfume)
        .slice(0, 4),
    [products],
  );
  const inspiredProducts = useMemo(
    () =>
      products
        .filter((product) => product.productType === "inspired" || product.inspiredPerfume)
        .slice(0, 4),
    [products],
  );
  const collectionHighlights = useMemo(
    () =>
      [
        {
          key: "original",
          eyebrow: "Original Collection",
          title: "Authentic luxury signatures",
          copy: "Shop original perfume houses, private blends, and premium bottles with their own identity.",
          image: homeConfig.originalCollectionImage || originalProducts[0]?.image || showcaseProducts[0]?.image || "",
          to: "/shop?productType=original",
        },
        {
          key: "inspired",
          eyebrow: "Inspired Collection",
          title: "Crafted inspired alternatives",
          copy: "Explore high-quality inspired perfumes designed for familiar scent moods at a more accessible price.",
          image: homeConfig.inspiredCollectionImage || inspiredProducts[0]?.image || showcaseProducts[1]?.image || showcaseProducts[0]?.image || "",
          to: "/shop?productType=inspired",
        },
      ],
    [homeConfig.inspiredCollectionImage, homeConfig.originalCollectionImage, inspiredProducts, originalProducts, showcaseProducts],
  );
  const homepageCategories = useMemo(() => {
    const sorted = [...categories].sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
    const featured = sorted.filter((item) => item.featured);
    return (featured.length ? featured : sorted).slice(0, 4);
  }, [categories]);

  const heroProduct = showcaseProducts[0] || products[0];
  const subscribeProduct = showcaseProducts[3] || showcaseProducts[0] || products[0];
  const heroSlides = useMemo(() => {
    if (homeConfig.heroSlides?.length) return homeConfig.heroSlides;
    return [
      {
        image: homeConfig.heroPoster || heroProduct?.image || "",
        eyebrow: "The Essence Of Legacy",
        title: homeConfig.headline || "Timeless by Nature. Eternal in Essence.",
        subtitle: homeConfig.subheading || "Crafted from the rarest ouds, our perfumes embody elegance, depth, and heritage.",
      },
    ];
  }, [homeConfig, heroProduct]);
  const currentSlide = heroSlides[activeSlide] || heroSlides[0];

  useEffect(() => {
    setActiveSlide(0);
  }, [heroSlides.length]);

  useEffect(() => {
    if (heroSlides.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  const handleSubscribe = async (event) => {
    event.preventDefault();
    if (!email.trim()) {
      toast.error("Enter your email");
      return;
    }

    try {
      setIsSubmitting(true);
      await subscribeNewsletter(email.trim());
      setEmail("");
      toast.success("Subscribed to the legacy list");
    } catch (error) {
      toast.error(error.message || "Unable to subscribe");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div ref={scope} className="bg-[#050403] text-[#f7f1e7]">
      <Seo
        title="Luxury Oud Perfumes"
        description="Discover Noir Oudh originals and inspired perfumes, new arrivals, best sellers, and curated fragrance collections."
        image={homeConfig.heroPoster || heroProduct?.image || "/favicon.svg"}
        canonicalPath="/"
      />
      <section
        className="relative h-[860px] overflow-hidden bg-[#050403] bg-[position:right_center] bg-no-repeat sm:h-[860px] lg:h-[900px] xl:h-[735px]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide?.image || `slide-${activeSlide}`}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
          >
            <div
              className="absolute inset-0 bg-[position:right_center] bg-no-repeat"
              style={{
                backgroundImage: currentSlide?.image ? `url(${currentSlide.image})` : undefined,
                backgroundSize: "auto 100%",
                backgroundPosition: "right center",
              }}
            />
            <div
              className="absolute inset-y-0 left-0 hidden w-[72%] lg:block"
              style={{
                backgroundImage: currentSlide?.image ? `url(${currentSlide.image})` : undefined,
                backgroundSize: "auto 100%",
                backgroundPosition: "right center",
                filter: "blur(26px)",
                opacity: 0.42,
                maskImage: "linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.95) 48%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.95) 48%, transparent 100%)",
              }}
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_28%,rgba(173,132,81,0.18),transparent_18%),linear-gradient(90deg,rgba(5,4,3,0.985),rgba(5,4,3,0.95)_26%,rgba(5,4,3,0.82)_38%,rgba(5,4,3,0.56)_50%,rgba(5,4,3,0.28)_61%,rgba(5,4,3,0.82))]" />
        <div className="pointer-events-none absolute inset-y-0 left-[28%] hidden w-52 bg-[linear-gradient(90deg,rgba(5,4,3,0.95),rgba(5,4,3,0.38),transparent)] blur-3xl lg:block" />
        <div className="page-shell relative h-full">
          <div className="grid h-full items-center pb-18 pt-34 lg:grid-cols-[84px_minmax(0,1fr)] lg:gap-10 lg:pb-20 lg:pt-36">
            {heroSlides.length > 1 ? (
              <div className="hidden h-full lg:flex lg:items-center">
                <div className="flex flex-col gap-5 pt-8">
                  {heroSlides.map((slide, index) => {
                    const active = index === activeSlide;
                    const label = `${index + 1}`.padStart(2, "0");
                    return (
                      <button
                        key={`${slide.image}-${index}-rail`}
                        type="button"
                        onClick={() => setActiveSlide(index)}
                        className="group flex items-center gap-3 text-left"
                        aria-label={`Show hero slide ${index + 1}`}
                      >
                        <span className={`text-sm tracking-[0.24em] transition ${active ? "text-[#f2ddbb]" : "text-white/34 group-hover:text-white/68"}`}>
                          {label}
                        </span>
                        <span className="relative h-10 w-px overflow-hidden bg-white/14">
                          <span
                            className={`absolute inset-x-0 bottom-0 bg-[#c79d63] transition-all duration-500 ease-out ${
                              active ? "h-full" : "h-0"
                            }`}
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="relative flex h-full min-h-0 max-w-xl flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeSlide}-${currentSlide?.title || "hero-slide"}`}
                  initial={{ opacity: 0, x: 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -28 }}
                  transition={{ duration: 0.55, ease: "easeInOut" }}
                  className="max-w-xl"
                >
                  <p className="text-[11px] uppercase tracking-[0.42em] text-[#d3b17a]">{currentSlide?.eyebrow || "The essence of legacy"}</p>
                  <h1 className="mt-6 font-display text-5xl leading-[0.92] text-[#fff8ef] sm:text-6xl lg:text-[5.2rem]">
                    {String(currentSlide?.title || "Timeless by Nature. Eternal in Essence.")
                      .split(". ")
                      .map((part, index, array) => (
                        <span key={`${part}-${index}`} className="block">
                          {index === array.length - 1 ? <span className="text-[#c79d63]">{part}</span> : part}
                          {index < array.length - 1 ? "." : ""}
                        </span>
                      ))}
                  </h1>
                  <p className="mt-8 max-w-md text-base leading-8 text-white/70">
                    {currentSlide?.subtitle || homeConfig.subheading || "Crafted from the rarest ouds, our perfumes embody elegance, depth, and heritage."}
                  </p>
                  <div className="mt-10 flex flex-wrap items-center gap-5">
                    <Link to="/shop" className="gold-button px-8">
                      Explore Collection
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
              {heroSlides.length > 1 ? (
                <div className="mt-10 flex items-center gap-3 lg:hidden">
                  {heroSlides.map((slide, index) => (
                    <button
                      key={`${slide.image}-${index}`}
                      type="button"
                      onClick={() => setActiveSlide(index)}
                      className={`h-2.5 transition ${index === activeSlide ? "w-12 bg-[#c79d63]" : "w-6 bg-white/20"}`}
                      aria-label={`Show hero slide ${index + 1}`}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#060504] py-18 sm:py-22">
        <div className="page-shell">
          {homepageCategories.length ? (
            <div className="mb-16">
              <div className="text-center">
                <p className="text-[11px] uppercase tracking-[0.42em] text-[#c79d63]">Categories</p>
                <h2 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">Shop by curated category</h2>
              </div>
              <div className="mx-auto mt-10 grid max-w-6xl gap-5 md:grid-cols-2 xl:grid-cols-4">
                {homepageCategories.map((category) => (
                  <Link
                    key={category._id}
                    to={`/shop?category=${encodeURIComponent(category.name)}`}
                    className="group overflow-hidden border border-[#ad8451]/10 bg-[linear-gradient(180deg,rgba(24,18,13,0.98),rgba(8,7,6,0.98))]"
                  >
                    <div className="relative aspect-[5/6] overflow-hidden">
                      {category.image ? <img src={category.image} alt={category.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" loading="lazy" decoding="async" /> : null}
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,4,3,0.08),rgba(5,4,3,0.45)_42%,rgba(5,4,3,0.94))]" />
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <p className="text-[10px] uppercase tracking-[0.3em] text-[#c79d63]">{category.productType || "all"}</p>
                        <h3 className="mt-3 font-display text-2xl text-[#fff7eb]">{category.name}</h3>
                        {category.description ? <p className="mt-3 line-clamp-2 text-sm leading-6 text-white/62">{category.description}</p> : null}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.42em] text-[#c79d63]">Featured Collection</p>
            <h2 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">Two ways to shop the house</h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/58 sm:text-base">
              Browse the catalog as original luxury bottles or inspired alternatives, depending on what you want to discover.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-2">
            {collectionHighlights.map((collection, index) => (
              <motion.article
                key={collection.key}
                initial={{ opacity: 0, x: index < 2 ? -120 : 120, scale: 0.94 }}
                whileInView={{ opacity: 1, x: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="group mx-auto aspect-square w-full max-w-[24rem] overflow-hidden border border-[#ad8451]/10 bg-[linear-gradient(180deg,rgba(24,18,13,0.98),rgba(8,7,6,0.98))]"
              >
                <div className="relative h-full">
                  <div className="absolute inset-0 overflow-hidden">
                    <img
                      src={collection.image}
                      alt={collection.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,4,3,0.08),rgba(5,4,3,0.42)_38%,rgba(5,4,3,0.92))]" />
                  <div className="relative flex h-full flex-col justify-end p-5 sm:p-6">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.28em] text-[#c79d63]">{collection.eyebrow}</p>
                      <h3 className="mt-3 font-display text-[1.8rem] leading-tight text-[#fff7eb] sm:text-[2rem]">{collection.title}</h3>
                      <p className="mt-3 max-w-sm text-sm leading-6 text-white/62">{collection.copy}</p>
                    </div>
                    <div className="mt-6 flex items-center justify-end gap-4 border-t border-white/8 pt-4">
                      <Link
                        to={collection.to}
                        className="inline-flex text-xs uppercase tracking-[0.28em] text-[#d9b57a] transition hover:text-white"
                      >
                        Explore Collection
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Link to="/shop" className="gold-button px-8">
              View All Collections
            </Link>
          </div>
        </div>
      </section>

      <ProductShowcaseSection
        eyebrow="New Arrivals"
        title="Fresh additions to the house"
        copy="Latest launches with modern signatures, polished presentation, and immediate presence."
        products={newArrivals}
        onQuickView={setSelectedProduct}
      />

      <ProductShowcaseSection
        eyebrow="Best Sellers"
        title="The bottles customers return for"
        copy="Our strongest movers, chosen for their projection, refinement, and repeat appeal."
        products={bestSellers}
        onQuickView={setSelectedProduct}
      />

      <ProductShowcaseSection
        eyebrow="Original Perfumes"
        title="Authentic luxury perfume houses"
        copy="A curated edit of original signatures from iconic perfume makers and private blends."
        products={originalProducts}
        onQuickView={setSelectedProduct}
        query="category=Original%20Perfumes"
      />

      <ProductShowcaseSection
        eyebrow="Inspired Perfumes"
        title="Crafted interpretations with presence"
        copy="High-quality inspired compositions built to deliver the mood and richness customers love."
        products={inspiredProducts}
        onQuickView={setSelectedProduct}
        query="category=Inspired%20Perfumes"
      />

      <section className="bg-[#f4ebdd] py-18 text-[#17120d] sm:py-20">
        <div className="page-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="max-w-md">
            <p className="text-[11px] uppercase tracking-[0.42em] text-[#aa8552]">Craftsmanship</p>
            <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
              The Art Behind
              <span className="block">Every Drop</span>
            </h2>
            <div className="mt-6 h-px w-20 bg-[#ad8451]" />
            <p className="mt-6 text-base leading-8 text-[#3b3024]/78">
              From treasured oud to carefully aged oils, every step is a meticulous process guided by patience, precision, and reverence for the material.
            </p>
            <Link to="/about" className="mt-8 inline-flex border border-[#ad8451]/48 px-7 py-4 text-xs uppercase tracking-[0.28em] text-[#3b2d1f] transition hover:bg-[#ad8451] hover:text-[#100b07]">
              Explore The Process
            </Link>
          </div>

          <div className="grid gap-0 sm:grid-cols-2 xl:grid-cols-4">
            {craftsmanshipPoints.map((point) => {
              const Icon = point.icon;
              return (
                <div key={point.title} className="border-l border-t border-[#ad8451]/18 px-6 py-6 first:border-l-0 sm:first:border-l-0 xl:border-t-0">
                  <Icon size={28} className="text-[#b78d57]" />
                  <p className="mt-5 text-[11px] uppercase tracking-[0.3em] text-[#b78d57]">{point.title}</p>
                  <p className="mt-3 text-sm leading-7 text-[#3b3024]/74">{point.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#050403] py-16">
        <div className="page-shell">
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.42em] text-[#c79d63]">Why Noir Oudh?</p>
            <h2 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">More Than a Fragrance. It&apos;s an Experience.</h2>
          </div>
          <div className="mt-12 grid gap-0 md:grid-cols-2 xl:grid-cols-4">
            {experiencePoints.map((point) => {
              const Icon = point.icon;
              return (
                <div key={point.title} className="border-l border-[#ad8451]/18 px-6 py-4 first:border-l-0">
                  <Icon size={26} className="text-[#c79d63]" />
                  <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-[#d9b57a]">{point.title}</p>
                  <p className="mt-3 text-sm leading-7 text-white/60">{point.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        className="relative overflow-hidden bg-[#070605] bg-cover bg-[center_right] bg-no-repeat py-18"
        style={{
          backgroundImage: homeConfig.legacySectionImage
            ? `url(${homeConfig.legacySectionImage})`
            : subscribeProduct?.image
              ? `url(${subscribeProduct.image})`
              : undefined,
        }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,9,7,0.94),rgba(12,9,7,0.8)_42%,rgba(12,9,7,0.72)_62%,rgba(12,9,7,0.88)),radial-gradient(circle_at_78%_38%,rgba(173,132,81,0.14),transparent_20%)]" />
        <div className="page-shell relative">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <p className="text-[11px] uppercase tracking-[0.42em] text-[#c79d63]">Join The Legacy</p>
            <h2 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">Be Part of a Timeless Tradition</h2>
            <p className="mt-4 text-base leading-8 text-white/66">
              Subscribe to receive exclusive offers, early access, and stories from the world of oud.
            </p>
            <form onSubmit={handleSubscribe} className="mx-auto mt-8 flex w-full max-w-xl flex-col gap-3 sm:flex-row">
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                className="h-13 flex-1 border border-[#ad8451]/24 bg-[rgba(255,255,255,0.02)] px-5 text-sm text-white outline-none placeholder:text-white/30"
              />
              <button type="submit" className="gold-button px-8" disabled={isSubmitting}>
                {isSubmitting ? "Joining..." : "Subscribe"}
              </button>
            </form>
          </div>
        </div>
      </section>
      <QuickViewModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
