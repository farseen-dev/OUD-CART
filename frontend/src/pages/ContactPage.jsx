import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiMail, FiMapPin, FiPhoneCall } from "react-icons/fi";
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
      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="section-title">Speak with the concierge.</h1>
          <p className="section-copy mt-5">
            For bespoke gifting, private consultations, wholesale requests, or VIP launch previews.
          </p>
          <div className="mt-8 grid gap-4">
            {[
              { icon: FiMail, label: "Email", value: "concierge@noiroudh.house" },
              { icon: FiPhoneCall, label: "Private line", value: "+971 50 000 0000" },
              { icon: FiMapPin, label: "Atelier", value: "Dubai Design District" },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label} className="luxury-card flex items-center gap-4 rounded-[24px] p-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#c6a15b]/20 bg-[#c6a15b]/10 text-[#f0d7a1]">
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
        </div>
        <form className="glass-panel grid gap-4 rounded-[30px] p-7" onSubmit={handleSubmit}>
          <input
            className="rounded-[18px] border border-white/10 bg-black/35 px-5 py-4"
            placeholder="Full name"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            required
          />
          <input
            className="rounded-[18px] border border-white/10 bg-black/35 px-5 py-4"
            placeholder="Email address"
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            required
          />
          <textarea
            rows="6"
            className="rounded-[18px] border border-white/10 bg-black/35 px-5 py-4"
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
    </section>
  );
}
