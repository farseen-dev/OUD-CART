export function PageHero({ eyebrow, title, copy, side }) {
  return (
    <section className="page-hero mb-10">
      <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.02),transparent_26%,transparent_74%,rgba(173,132,81,0.06))]" />
      <div className="relative grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.42em] text-[#d8ba88]">{eyebrow}</p>
          <h1 className="section-title mt-5 max-w-4xl text-[#fff7eb]">{title}</h1>
          {copy ? <p className="section-copy mt-6 max-w-2xl">{copy}</p> : null}
        </div>
        {side ? <div>{side}</div> : null}
      </div>
    </section>
  );
}
