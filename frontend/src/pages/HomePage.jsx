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

export function HomePage() {
  const scope = useRef(null);
  useScrollAnimations(scope);
  const { featuredProducts, products, subscribeNewsletter, homeConfig } = useStore();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const showcaseProducts = useMemo(
    () => (featuredProducts.length ? featuredProducts.slice(0, 4) : products.slice(0, 4)),
    [featuredProducts, products],
  );

  const heroProduct = showcaseProducts[0] || products[0];
  const storyProduct = showcaseProducts[1] || products[1] || heroProduct;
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

      <section className="bg-[linear-gradient(90deg,#291c12_0%,#f5ecde_36%,#f8f1e8_100%)] text-[#17120d]">
        <div className="page-shell grid items-stretch gap-0 lg:grid-cols-[1fr_1.08fr]">
          <div className="min-h-[28rem] overflow-hidden">
            {storyProduct ? <img src={storyProduct.image} alt={storyProduct.name} className="h-full w-full object-cover" /> : null}
          </div>
          <div className="flex items-center px-8 py-14 sm:px-12 lg:px-16">
            <div className="max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.42em] text-[#aa8552]">Our Story</p>
              <h2 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">
                Rooted in Heritage.
                <span className="block">Perfected by Time.</span>
              </h2>
              <div className="mt-6 h-px w-20 bg-[#ad8451]" />
              <p className="mt-6 text-base leading-8 text-[#3b3024]/78">
                Our journey begins in regions where oud, amber, smoke, and wood are treated as ceremony. Each fragrance is built as a tribute to craft, patience, and timeless luxury.
              </p>
              <Link to="/about" className="mt-8 inline-flex border border-[#ad8451]/48 px-7 py-4 text-xs uppercase tracking-[0.28em] text-[#3b2d1f] transition hover:bg-[#ad8451] hover:text-[#100b07]">
                Discover Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#060504] py-18 sm:py-22">
        <div className="page-shell">
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.42em] text-[#c79d63]">Our Collections</p>
            <h2 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">Scents That Speak Elegance</h2>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-4">
            {showcaseProducts.map((product) => (
              <article key={product._id} className="overflow-hidden border border-[#ad8451]/10 bg-[linear-gradient(180deg,rgba(24,18,13,0.98),rgba(8,7,6,0.98))]">
                <img src={product.image} alt={product.name} className="h-80 w-full object-cover" />
                <div className="p-5">
                  <h3 className="font-display text-2xl text-[#fff7eb]">{product.name}</h3>
                  <p className="mt-2 text-sm text-white/62">{product.category}</p>
                  <Link to={`/shop/${product.slug}`} className="mt-5 inline-flex text-xs uppercase tracking-[0.28em] text-[#d9b57a] transition hover:text-white">
                    Shop Now
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Link to="/shop" className="gold-button px-8">
              View All Collections
            </Link>
          </div>
        </div>
      </section>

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
    </div>
  );
}
