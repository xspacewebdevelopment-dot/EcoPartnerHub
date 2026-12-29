import { QUICK_ACTIONS } from "./data";
import { DashboardIcon } from "./Icons";

export function QuickActions() {
  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">

      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[14px] font-semibold text-slate-900">
          Quick Actions
        </h2>
      </div>

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

        {QUICK_ACTIONS.map((item) => (
          <button
            key={item.label}
            type="button"
            className="group flex flex-col items-center justify-center gap-3 min-h-[100px] rounded-xl border border-slate-200 bg-white p-3 transition-all hover:border-emerald-300 hover:bg-emerald-50/50 hover:shadow-sm"
          >

            {/* Action Icon */}
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center transition-colors group-hover:bg-emerald-100">
              <DashboardIcon
                name={item.icon}
                className="w-5 h-5"
              />
            </div>

            {/* Action Label */}
            <span className="text-[11px] font-medium text-slate-700 text-center leading-tight group-hover:text-emerald-700">
              {item.label}
            </span>

          </button>
        ))}

      </div>
    </section>
  );
}
