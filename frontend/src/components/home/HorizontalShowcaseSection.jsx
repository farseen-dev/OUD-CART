import { useStore } from "../../contexts/StoreContext";

export function HorizontalShowcaseSection() {
  const { bestSellers } = useStore();

  return (
    <section className="py-24">
      <div className="page-shell mb-10">
        <p className="eyebrow">Scroll Showcase</p>
        <h2 className="section-title">A pinned horizontal sequence that feels closer to a campaign reveal.</h2>
      </div>
      <div className="px-4 pb-6 sm:px-6 lg:px-10">
        <div className="overflow-hidden" data-horizontal-track>
          <div className="flex w-max gap-6" data-horizontal-panels>
            {bestSellers.map((item, index) => (
              <article
                key={item._id}
                className="luxury-card relative w-[84vw] max-w-[620px] overflow-hidden p-4"
              >
                <img src={item.image} alt={item.name} className="h-[460px] w-full rounded-[24px] object-cover sm:h-[580px]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                <div className="absolute left-8 top-8 rounded-full border border-white/10 bg-[rgba(8,8,8,0.52)] px-4 py-2 text-[10px] uppercase tracking-[0.3em] text-white/60 backdrop-blur-xl">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div className="absolute bottom-8 left-8 right-8">
                  <p className="text-xs uppercase tracking-[0.32em] text-[#f0d7a1]">{item.category}</p>
                  <h3 className="mt-3 max-w-md font-display text-4xl leading-tight">{item.name}</h3>
                  <p className="mt-3 max-w-sm text-sm leading-7 text-white/66">{item.mood}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
