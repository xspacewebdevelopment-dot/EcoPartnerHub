import { DashboardIcon } from "./Icons";

export function Header() {
  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between gap-4">

        {/* Search Bar */}
        <div className="relative w-full max-w-[360px]">
          <DashboardIcon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
          />

          <input
            type="search"
            aria-label="Search dashboard"
            placeholder="Search anything..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-[13px] text-slate-700 placeholder:text-slate-400 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4 sm:gap-5 shrink-0">

          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <DashboardIcon
              name="notifications"
              className="w-5 h-5"
            />

            <span className="absolute top-0 right-0 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
              5
            </span>
          </button>

          {/* Divider */}
          <div className="h-8 w-px bg-slate-200 hidden sm:block" />

          {/* Admin Profile */}
          <button
            type="button"
            aria-label="Super Admin profile"
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold shrink-0">
              SA
            </div>

            <div className="hidden sm:block">
              <p className="text-[13px] font-semibold text-slate-900">
                Super Admin
              </p>

              <p className="text-[11px] text-slate-500">
                Administrator
              </p>
            </div>

            <DashboardIcon
              name="chevronDown"
              className="w-4 h-4 text-slate-500 hidden sm:block"
            />
          </button>

        </div>
      </div>
    </header>
  );
}
