import { useState } from "react";
import { toast } from "react-hot-toast";
import { useStore } from "../../contexts/StoreContext";

export function NewsletterSection() {
  const { subscribeNewsletter } = useStore();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      await subscribeNewsletter(email);
      setEmail("");
      toast.success("Subscribed to the private list");
    } catch {
      toast.error("Unable to subscribe right now");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-shell py-24">
      <div className="glass-panel relative overflow-hidden rounded-[36px] p-8 sm:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(198,161,91,0.18),transparent_28%)]" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
          <div>
            <p className="eyebrow">Private List</p>
            <h2 className="section-title max-w-2xl">Receive launch films, atelier notes, and members-only reserve drops.</h2>
          </div>
          <form className="grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded-full border border-white/10 bg-black/35 px-6 py-4 text-sm outline-none placeholder:text-white/35"
              required
            />
            <button type="submit" className="gold-button">
              {isSubmitting ? "Joining..." : "Join Concierge"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
