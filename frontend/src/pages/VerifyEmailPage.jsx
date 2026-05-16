import { useState } from "react";
import { toast } from "react-hot-toast";
import { PageHero } from "../components/common/PageHero";
import { api, extractErrorMessage } from "../services/api";

export function VerifyEmailPage() {
  const [token, setToken] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      await api.post("/auth/verify-email", { token });
      toast.success("Email verified");
    } catch (error) {
      toast.error(extractErrorMessage(error, "Unable to verify"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-shell py-14">
      <PageHero
        eyebrow="Verify Email"
        title="Confirm your email before accessing protected account flows."
        copy="This page is ready for token-based verification from signup emails once outbound mail delivery is connected."
      />
      <form onSubmit={handleSubmit} className="glass-panel max-w-xl rounded-[30px] p-7">
        <input
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="Verification token"
          className="field-input w-full"
          required
        />
        <button type="submit" className="gold-button mt-5">
          {isSubmitting ? "Verifying..." : "Verify Email"}
        </button>
      </form>
    </section>
  );
}
