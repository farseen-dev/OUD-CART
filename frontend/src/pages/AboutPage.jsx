import { Seo } from "../components/common/Seo";

export function AboutPage() {
  return (
    <section className="page-shell py-14">
      <Seo
        title="About Noir Oudh"
        description="Learn about the heritage, design direction, and luxury perfume philosophy behind Noir Oudh."
        canonicalPath="/about"
      />
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[11px] uppercase tracking-[0.34em] text-[#c79d63]">About</p>
        <h1 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">A quieter house, built around perfume.</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/62 sm:text-base">
          Noir Oudh is shaped by heritage, patience, and a more timeless presentation.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl gap-6 lg:grid-cols-2">
        <div className="border border-white/10 bg-[rgba(255,255,255,0.02)] p-8">
          <h2 className="font-display text-3xl text-[#fff7eb]">What shapes the brand</h2>
          <div className="mt-5 space-y-4 text-sm leading-8 text-white/66 sm:text-base">
            <p>
              Large-breathing typography, restrained gold detailing, darker surfaces, and more composed spacing move the site toward a heritage-led luxury presence.
            </p>
            <p>
              The interface is less about novelty now and more about permanence, craft, and a feeling of ceremony around each bottle.
            </p>
          </div>
        </div>
        <div className="border border-white/10 bg-[rgba(255,255,255,0.02)] p-8">
          <h2 className="font-display text-3xl text-[#fff7eb]">What supports growth</h2>
          <div className="mt-5 space-y-4 text-sm leading-8 text-white/66 sm:text-base">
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
