import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiMail, FiMapPin, FiPhoneCall } from "react-icons/fi";
import { Seo } from "../components/common/Seo";
import { useStore } from "../contexts/StoreContext";

export function ContactPage() {
  const { submitContact } = useStore();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      await submitContact(form);
      setForm({ name: "", email: "", message: "" });
      toast.success("Inquiry sent to the concierge");
    } catch {
      toast.error("Unable to send your inquiry");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-shell py-14">
      <Seo
        title="Contact Noir Oudh"
        description="Contact Noir Oudh for bespoke gifting, private consultations, wholesale perfume requests, and VIP fragrance support."
        canonicalPath="/contact"
      />
      <div className="mx-auto max-w-5xl">
        <div className="max-w-3xl">
          <p className="text-[11px] uppercase tracking-[0.34em] text-[#c79d63]">Contact</p>
          <h1 className="mt-4 font-display text-4xl text-[#fff7eb] sm:text-5xl">Speak with us.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/62 sm:text-base">
            For bespoke gifting, private consultations, wholesale requests, or VIP launch previews.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="grid gap-4">
            {[
              { icon: FiMail, label: "Email", value: "concierge@noiroudh.house" },
              { icon: FiPhoneCall, label: "Private line", value: "+971 50 000 0000" },
              { icon: FiMapPin, label: "Atelier", value: "Dubai Design District" },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label} className="flex items-center gap-4 border border-white/10 bg-[rgba(255,255,255,0.02)] p-5">
                  <span className="inline-flex h-12 w-12 items-center justify-center border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1]">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-[#c6a15b]">{item.label}</p>
                    <p className="mt-1 text-sm text-white/75">{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <form className="grid gap-4 border border-white/10 bg-[rgba(255,255,255,0.02)] p-7" onSubmit={handleSubmit}>
            <input
              className="border border-white/10 bg-black/20 px-5 py-4 text-white outline-none placeholder:text-white/35"
              placeholder="Full name"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              required
            />
            <input
              className="border border-white/10 bg-black/20 px-5 py-4 text-white outline-none placeholder:text-white/35"
              placeholder="Email address"
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              required
            />
            <textarea
              rows="6"
              className="border border-white/10 bg-black/20 px-5 py-4 text-white outline-none placeholder:text-white/35"
              placeholder="Tell us about your request"
              value={form.message}
              onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
              required
            />
            <button type="submit" className="gold-button justify-self-start">
              {isSubmitting ? "Sending..." : "Send Inquiry"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
