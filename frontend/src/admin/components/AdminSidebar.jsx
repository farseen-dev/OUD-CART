import { FiChevronRight, FiLogOut } from "react-icons/fi";
import { adminTabs } from "../config/adminConfig";

export function AdminSidebar({ activeTab, setActiveTab, onLogout }) {
  return (
    <aside className="admin-sidebar-panel sticky top-4 flex max-h-[calc(100vh-2rem)] flex-col overflow-hidden xl:top-4">
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs uppercase tracking-[0.34em] text-[#d2b27a]">Admin Panel</p>
        <h1 className="mt-3 font-display text-4xl text-[#fff9f1]">Noir Oudh</h1>
        <p className="mt-3 text-sm leading-7 text-white/58">Editorial control for products, customers, and order fulfillment.</p>
      </div>

      <div className="scrollbar-hidden mt-6 grid flex-1 gap-3 overflow-y-auto pr-1">
        {adminTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-between rounded-[18px] border px-4 py-3 text-sm uppercase tracking-[0.24em] transition duration-300 ${
                active
                  ? "border-[#d3b98d]/32 bg-[linear-gradient(135deg,rgba(211,185,141,0.18),rgba(211,185,141,0.08))] text-[#f6e7c6] shadow-[0_14px_28px_rgba(0,0,0,0.18)]"
                  : "border-white/10 bg-white/[0.03] text-white/68 hover:-translate-y-0.5 hover:border-[#d3b98d]/24 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={15} />
                {tab.label}
              </span>
              <FiChevronRight size={14} />
            </button>
          );
        })}
      </div>

      <button type="button" onClick={onLogout} className="admin-dark-button mt-8 w-full">
        <FiLogOut size={16} />
        <span className="ml-2">Logout</span>
      </button>
    </aside>
  );
}
