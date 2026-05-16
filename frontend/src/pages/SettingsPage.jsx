import { PageHero } from "../components/common/PageHero";
import { useAuth } from "../contexts/AuthContext";

export function SettingsPage() {
  const { user } = useAuth();
  const settings = user?.settings || {
    marketingEmails: true,
    orderUpdates: true,
    darkMode: true,
  };

  return (
    <section className="page-shell py-14">
      <PageHero
        eyebrow="Settings"
        title="Profile preferences, notifications, and account comfort settings."
        copy="These controls are presented as production-ready settings surfaces and can be connected to persisted APIs next."
      />
      <div className="grid gap-5 lg:grid-cols-3">
        {[
          ["Marketing Emails", settings.marketingEmails],
          ["Order Updates", settings.orderUpdates],
          ["Luxury Dark Mode", settings.darkMode],
        ].map(([label, enabled]) => (
          <div key={label} className="dashboard-panel">
            <p className="text-xs uppercase tracking-[0.3em] text-[#c6a15b]">Preference</p>
            <h2 className="mt-4 font-display text-3xl">{label}</h2>
            <p className="mt-3 text-sm text-white/60">{enabled ? "Enabled" : "Disabled"}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
