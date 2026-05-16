import { FiMessageSquare, FiStar } from "react-icons/fi";
import { testimonials } from "../../data/mockData";
import { SectionHeading } from "../common/SectionHeading";

export function TestimonialsSection() {
  return (
    <section className="page-shell py-24">
      <SectionHeading
        eyebrow="Testimonials"
        title="Client notes that now sit in a cleaner, more gallery-like layout."
        copy="Even the social proof has been simplified so it feels designed rather than decorative."
        align="center"
      />
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {testimonials.map((item) => (
          <article key={item.name} data-reveal className="mesh-card rounded-[28px] border border-white/10 p-7">
            <div className="mb-5 flex items-center justify-between">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1]">
                <FiMessageSquare size={17} />
              </span>
              <span className="inline-flex items-center gap-1 text-[#f0d7a1]">
                <FiStar size={14} />
                <FiStar size={14} />
                <FiStar size={14} />
                <FiStar size={14} />
                <FiStar size={14} />
              </span>
            </div>
            <p className="text-lg leading-8 text-white/76">"{item.quote}"</p>
            <div className="mt-8">
              <p className="font-display text-3xl">{item.name}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.28em] text-[#c6a15b]">{item.role}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
