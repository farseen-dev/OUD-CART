import { motion } from "framer-motion";
import { FiArrowRight, FiAward, FiClock, FiGlobe, FiStar } from "react-icons/fi";
import { homeConfig as fallbackHomeConfig, stats } from "../../data/mockData";
import { useStore } from "../../contexts/StoreContext";

export function HeroSection() {
  const { homeConfig } = useStore();
  const config = homeConfig || fallbackHomeConfig;
  const statIcons = [FiAward, FiGlobe, FiClock, FiStar];

  return (
    <section className="page-shell relative min-h-[96vh]">
      <div className="ambient-orb left-[4%] top-20 h-32 w-32 bg-[#c6a15b]/10" />
      <div className="ambient-orb right-[8%] top-44 h-48 w-48 bg-[#ffffff]/[0.04]" />

      <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="pt-10" data-reveal-stagger>
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Editorial Fragrance House
          </motion.p>

          <motion.h1
            className="max-w-5xl text-balance font-display text-[3.6rem] leading-[0.88] sm:text-[4.8rem] lg:text-[6.6rem]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.9 }}
          >
            A modern perfume storefront
            <span className="block text-gradient-gold">with sharper atmosphere and cinematic pacing.</span>
          </motion.h1>

          <motion.p
            className="mt-7 max-w-2xl text-base leading-8 text-white/70 sm:text-lg"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            {config.headline} {config.subheading}
          </motion.p>

          <motion.div
            className="mt-10 flex flex-wrap gap-4"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.68 }}
          >
            <a href="#featured" className="gold-button">
              Explore Collection
              <FiArrowRight className="ml-2" size={16} />
            </a>
            <a href="#story" className="ghost-button">
              Discover the House
            </a>
          </motion.div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item, index) => {
              const Icon = statIcons[index] || FiStar;

              return (
                <div key={item.label} className="mesh-card rounded-[24px] border border-white/10 p-5" data-rotate-in>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c6a15b]/18 bg-[#c6a15b]/8 text-[#f0d7a1]">
                      <Icon size={16} />
                    </span>
                    <p className="font-display text-4xl text-[#f0d7a1]">{item.value}</p>
                  </div>
                  <p className="mt-4 text-xs uppercase tracking-[0.26em] text-white/48">{item.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative pt-6 lg:pt-0">
          <div className="luxury-card relative overflow-hidden p-4" data-fade-mask>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),transparent_40%,rgba(0,0,0,0.12))]" />
            <div className="relative overflow-hidden rounded-[28px]">
              <video
                className="h-[72vh] w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                poster={config.heroPoster}
              >
                <source src={config.heroVideo} type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(198,161,91,0.22),transparent_32%),linear-gradient(180deg,rgba(8,8,8,0.02),rgba(8,8,8,0.7))]" />
            </div>

            <div className="absolute bottom-8 left-8 right-8 grid gap-4 sm:grid-cols-[1fr_auto]">
              <div className="rounded-[22px] border border-white/10 bg-[rgba(8,8,8,0.55)] p-5 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Private Salon Mood</p>
                <p className="mt-3 font-display text-3xl leading-tight">
                  Cleaner silhouettes, quieter contrast, and deeper motion control.
                </p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-[rgba(8,8,8,0.55)] p-5 text-right backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.3em] text-white/45">Immersive View</p>
                <p className="mt-2 font-display text-4xl text-[#f0d7a1]">4K</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
