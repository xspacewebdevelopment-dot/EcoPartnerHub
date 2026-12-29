import { PENDING_ACTIONS } from "./data";
import { DashboardIcon } from "./Icons";

const ACTION_ICONS = [
  "verification",
  "complaints",
  "payments",
  "users",
];

const ACTION_DESCRIPTIONS = [
  "Awaiting approval",
  "Require resolution",
  "Awaiting processing",
  "Require review",
];

const ACTION_STYLES: Record<string, string> = {
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
  blue: "bg-blue-50 text-blue-600",
  violet: "bg-violet-50 text-violet-600",
};

export function PendingActions() {
  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">

      {/* Section Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="text-[14px] font-semibold text-slate-900">
          Pending Actions
        </h2>

        <button
          type="button"
          className="flex items-center gap-1 text-[11px] font-medium text-emerald-600 hover:text-emerald-700"
        >
          View All

          <DashboardIcon
            name="arrowRight"
            className="w-3.5 h-3.5"
          />
        </button>
      </div>

      {/* Pending Action Items */}
      <div className="divide-y divide-slate-100">

        {PENDING_ACTIONS.map((item, index) => (
          <div
            key={item.label}
            className="flex items-center gap-3 py-4"
          >

            {/* Action Icon */}
            <div
              className={`w-10 h-10 rounded-lg shrink-0 flex items-center justify-center ${
                ACTION_STYLES[item.tone]
              }`}
            >
              <DashboardIcon
                name={ACTION_ICONS[index]}
                className="w-5 h-5"
              />
            </div>

            {/* Action Information */}
            <div className="flex-1 min-w-0">
              <h3 className="text-[12px] font-semibold text-slate-800">
                {item.label}
              </h3>

              <p className="mt-1 text-[10px] text-slate-500">
                {ACTION_DESCRIPTIONS[index]}
              </p>
            </div>

            {/* Pending Count */}
            <span
              className={`min-w-8 h-8 px-2 rounded-lg flex items-center justify-center text-[13px] font-bold ${
                ACTION_STYLES[item.tone]
              }`}
            >
              {item.count}
            </span>

            <DashboardIcon
              name="chevronRight"
              className="w-4 h-4 shrink-0 text-slate-400"
            />

          </div>
        ))}

      </div>
    </section>
  );
}
