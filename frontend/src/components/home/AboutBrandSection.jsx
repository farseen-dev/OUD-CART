import { FiFeather, FiLayers, FiShield, FiZap } from "react-icons/fi";
import { SectionHeading } from "../common/SectionHeading";

export function AboutBrandSection() {
  const featureCards = [
    {
      icon: FiLayers,
      label: "Hand-finished storytelling modules for campaign-led launches",
    },
    {
      icon: FiZap,
      label: "Scroll-aware motion system using GSAP and Framer Motion",
    },
    {
      icon: FiFeather,
      label: "Luxury design language grounded in black, brass, smoke, and glass",
    },
    {
      icon: FiShield,
      label: "Ready for CMS-backed homepage customization in admin",
    },
  ];

  return (
    <section id="story" className="page-shell py-24">
      <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="luxury-card overflow-hidden" data-zoom data-fade-mask>
          <img
            src="https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=80"
            alt="Luxury perfume atelier"
            className="h-full min-h-[520px] w-full object-cover"
          />
        </div>
        <div data-reveal>
          <SectionHeading
            eyebrow="About The Brand"
            title="Built more like a contemporary brand world than a standard ecommerce template."
            copy="The goal is a cleaner, more authored experience with deeper rhythm, calmer surfaces, and more measured interaction design."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2" data-reveal-stagger>
            {featureCards.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label} className="mesh-card rounded-[24px] border border-white/10 p-5 text-sm leading-7 text-white/68">
                  <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1]">
                    <Icon size={18} />
                  </span>
                  <p>{item.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
