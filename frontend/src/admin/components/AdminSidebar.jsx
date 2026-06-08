import { FiChevronRight, FiLogOut } from "react-icons/fi";
import { adminTabs } from "../config/adminConfig";

export function AdminSidebar({ activeTab, setActiveTab, onLogout }) {
  return (
    <aside className="admin-sidebar-panel sticky top-4 flex max-h-[calc(100vh-2rem)] flex-col overflow-hidden xl:top-4">
      <div className="mb-6 border-b border-white/8 pb-5">
        <p className="text-[10px] uppercase tracking-[0.32em] text-[#c6a15b]">Admin Navigation</p>
      </div>

      <div className="scrollbar-hidden grid flex-1 gap-3 overflow-y-auto pr-1">
        {adminTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-between rounded-[18px] border px-4 py-3 text-sm uppercase tracking-[0.2em] transition duration-300 ${
                active
                  ? "border-[#c6a15b]/40 bg-[linear-gradient(135deg,rgba(198,161,91,0.18),rgba(198,161,91,0.06))] text-[#f7e7c2] shadow-[0_12px_24px_rgba(0,0,0,0.24)]"
                  : "border-white/10 bg-white/[0.03] text-white/62 hover:-translate-y-0.5 hover:border-[#c6a15b]/26 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border ${active ? "border-[#c6a15b]/24 bg-[#c6a15b]/12" : "border-white/10 bg-white/[0.04]"}`}>
                  <Icon size={15} />
                </span>
                <span className="text-left">
                  {tab.label}
                </span>
              </span>
              <FiChevronRight size={14} />
            </button>
          );
        })}
      </div>

      <button type="button" onClick={onLogout} className="admin-dark-button mt-8 w-full justify-center">
        <FiLogOut size={16} />
        <span className="ml-2">Logout</span>
      </button>
    </aside>
  );
}
