import { StatsCards } from "./StatsCards";
import { DashboardCharts } from "./DashboardCharts";
import { SystemOverview } from "./SystemOverview";
import { PendingActions } from "./PendingActions";
import { QuickActions } from "./QuickActions";
import { RecentActivity } from "./RecentActivity";
import { MarketplaceRevenue } from "./MarketplaceRevenue";
import { DashboardIcon } from "./Icons";

export function SuperAdminDashboardView() {
  return (
    <>
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Super Admin Dashboard
          </h1>

          <p className="mt-1 text-[12px] sm:text-[13px] text-slate-500">
            Monitor and manage your entire platform from one place.
          </p>
        </div>

        <button
          type="button"
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12px] font-medium text-slate-600 shadow-sm"
        >
          <DashboardIcon
            name="calendar"
            className="w-4 h-4"
          />

          Last 6 Months

          <DashboardIcon
            name="chevronDown"
            className="w-3.5 h-3.5"
          />
        </button>
      </div>

      {/* Summary Cards */}
      <StatsCards />

      {/* Analytics Charts */}
      <DashboardCharts />

      {/* System and Administrative Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <SystemOverview />
        <PendingActions />
        <QuickActions />
      </div>

      {/* Recent Activity and Revenue */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <RecentActivity />
        <MarketplaceRevenue />
      </div>

      {/* Dashboard Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 pb-2">
        <p className="text-[11px] text-slate-400">
          © EcoPartnerHub. All rights reserved.
        </p>

        <p className="text-[11px] text-slate-400">
          Super Admin Dashboard · Version 1.0
        </p>
      </footer>
    </>
  );
}
