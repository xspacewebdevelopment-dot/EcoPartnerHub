import { SYSTEM_OVERVIEW } from "./data";
import { DashboardIcon } from "./Icons";

const SYSTEM_ICONS = [
  "activity",
  "clock",
  "database",
  "verification",
];

const SYSTEM_STYLES = [
  "bg-emerald-50 text-emerald-600",
  "bg-blue-50 text-blue-600",
  "bg-violet-50 text-violet-600",
  "bg-emerald-50 text-emerald-600",
];

export function SystemOverview() {
  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-[14px] font-semibold text-slate-900">
          System Overview
        </h2>

        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />

          <span className="text-[10px] font-medium text-emerald-600">
            All Systems Operational
          </span>
        </div>
      </div>

      {/* System Metrics */}
      <div className="grid grid-cols-2 gap-3">

        {SYSTEM_OVERVIEW.map((item, index) => (
          <article
            key={item.label}
            className="border border-slate-100 bg-slate-50/60 rounded-lg p-3"
          >

            {/* Icon */}
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                SYSTEM_STYLES[index]
              }`}
            >
              <DashboardIcon
                name={SYSTEM_ICONS[index]}
                className="w-[18px] h-[18px]"
              />
            </div>

            {/* Label */}
            <p className="mt-3 text-[11px] font-medium text-slate-500">
              {item.label}
            </p>

            {/* Value */}
            <h3 className="mt-1 text-[21px] font-bold text-slate-900 tracking-tight">
              {item.value}
            </h3>

            {/* Database Usage Bar */}
            {item.label === "Database Usage" && (
              <div
                className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden"
                role="progressbar"
                aria-label="Database usage"
                aria-valuenow={42}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full bg-violet-500 rounded-full"
                  style={{ width: item.value }}
                />
              </div>
            )}

            {/* Status */}
            <div className="flex items-center gap-1 mt-2">
              <DashboardIcon
                name="check"
                className="w-3 h-3 text-emerald-500"
              />

              <span className="text-[10px] font-medium text-emerald-600">
                {item.status}
              </span>
            </div>

          </article>
        ))}

      </div>
    </section>
  );
}
