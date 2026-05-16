import { FiFeather, FiFilm, FiShield } from "react-icons/fi";
import { PageHero } from "../components/common/PageHero";

export function AboutPage() {
  return (
    <section className="page-shell py-14">
      <PageHero
        eyebrow="About The House"
        title="A fragrance house language rooted in heritage, patience, and timeless presentation."
        copy="Noir Oudh now leans into a more classic black-and-gold composition so the experience feels ceremonial, refined, and less like a standard ecommerce interface."
        side={
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: FiFilm, label: "Atmospheric", copy: "Immersive storytelling" },
              { icon: FiFeather, label: "Heritage", copy: "Classic luxury composition" },
              { icon: FiShield, label: "Enduring", copy: "Built to grow with the house" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="border border-[#ad8451]/14 bg-[rgba(255,255,255,0.02)] p-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center border border-[#ad8451]/20 bg-[#ad8451]/10 text-[#e5c38f]">
                    <Icon size={16} />
                  </span>
                  <p className="mt-4 text-xs uppercase tracking-[0.24em] text-[#d2b27a]">{item.label}</p>
                  <p className="mt-2 text-sm text-white/60">{item.copy}</p>
                </div>
              );
            })}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel p-8">
          <h2 className="font-display text-4xl text-[#fff7eb]">What shapes the atmosphere</h2>
          <div className="mt-6 space-y-4 text-base leading-8 text-white/68">
            <p>
              Large-breathing typography, restrained gold detailing, darker surfaces, and more composed spacing move the site toward a heritage-led luxury presence.
            </p>
            <p>
              The interface is less about novelty now and more about permanence, craft, and a feeling of ceremony around each bottle.
            </p>
          </div>
        </div>
        <div className="glass-panel p-8">
          <h2 className="font-display text-4xl text-[#fff7eb]">What supports growth</h2>
          <div className="mt-6 space-y-4 text-base leading-8 text-white/68">
            <p>
              The frontend is prepared for CMS-managed content zones, while the backend structure supports products,
              reviews, orders, admin analytics, and future payment workflows.
            </p>
            <p>
              That means the visual polish can scale with the business instead of needing a redesign the moment real
              content arrives.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
