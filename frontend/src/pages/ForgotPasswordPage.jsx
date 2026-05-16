import { useState } from "react";
import { toast } from "react-hot-toast";
import { PageHero } from "../components/common/PageHero";
import { api, extractErrorMessage } from "../services/api";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      await api.post("/auth/forgot-password", { email });
      toast.success("Reset instructions prepared");
    } catch (error) {
      toast.error(extractErrorMessage(error, "Unable to submit"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-shell py-14">
      <PageHero
        eyebrow="Forgot Password"
        title="Request a secure password reset."
        copy="The backend endpoint is scaffolded so you can plug in Nodemailer and tokenized reset links during deployment hardening."
      />
      <form onSubmit={handleSubmit} className="glass-panel max-w-xl rounded-[30px] p-7">
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email address"
          className="field-input w-full"
          required
        />
        <button type="submit" className="gold-button mt-5">
          {isSubmitting ? "Submitting..." : "Send Reset Request"}
        </button>
      </form>
    </section>
  );
}
