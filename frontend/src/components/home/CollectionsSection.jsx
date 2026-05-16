import { FiMoon, FiSun, FiWind } from "react-icons/fi";
import { collections } from "../../data/mockData";
import { SectionHeading } from "../common/SectionHeading";

export function CollectionsSection() {
  const icons = [FiMoon, FiSun, FiWind];

  return (
    <section className="page-shell py-24">
      <SectionHeading
        eyebrow="Luxury Collections"
        title="Three distinct olfactive worlds with stronger silhouette and atmosphere."
        copy="The panels are less decorative now and more art-directed, with cleaner surfaces and better spacing."
      />
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {collections.map((item, index) => {
          const Icon = icons[index] || FiMoon;

          return (
            <article
              key={item.title}
              data-reveal
              data-parallax-soft
              className={`luxury-card relative min-h-[420px] bg-gradient-to-br ${item.accent} p-8`}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.1),transparent_30%)]" />
              <div className="absolute bottom-0 left-0 right-0 h-32 bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.5))]" />
              <div className="relative">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-[#f0d7a1]">Collection</p>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/20 text-[#f0d7a1]">
                    <Icon size={18} />
                  </span>
                </div>
                <h3 className="mt-6 font-display text-4xl">{item.title}</h3>
                <p className="mt-4 max-w-sm text-sm leading-7 text-white/70">{item.description}</p>
                <div className="mt-14 flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-white/45">
                  Private composition
                  <div className="h-px w-14 bg-gradient-to-r from-[#f0d7a1] to-transparent" />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
