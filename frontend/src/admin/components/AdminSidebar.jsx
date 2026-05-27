import { FiChevronRight, FiLogOut } from "react-icons/fi";
import { adminTabs } from "../config/adminConfig";

export function AdminSidebar({ activeTab, setActiveTab, onLogout }) {
  return (
    <aside className="admin-sidebar-panel sticky top-4 flex max-h-[calc(100vh-2rem)] flex-col overflow-hidden xl:top-4">
      <div className="relative border-b border-slate-200 pb-7">
        <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-[10px] uppercase tracking-[0.28em] text-slate-600">
          Admin
        </div>
        <h1 className="mt-5 font-display text-[2.5rem] leading-none text-slate-900">Noir Oudh</h1>
        <p className="mt-3 max-w-[18rem] text-sm leading-7 text-slate-500">
          Catalog, orders, customers, and storefront management in one clean workspace.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Workspace</p>
            <p className="mt-2 font-display text-2xl text-slate-900">Admin</p>
          </div>
          <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Mode</p>
            <p className="mt-2 font-display text-2xl text-slate-900">Live</p>
          </div>
        </div>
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
              className={`flex items-center justify-between rounded-[18px] border px-4 py-3 text-sm uppercase tracking-[0.2em] transition duration-300 ${
                active
                  ? "border-slate-900 bg-slate-900 text-white shadow-[0_12px_24px_rgba(15,23,42,0.14)]"
                  : "border-slate-200 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border ${active ? "border-white/10 bg-white/10" : "border-slate-200 bg-slate-50"}`}>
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
