import { RECENT_ACTIVITY } from "./data";
import { DashboardIcon } from "./Icons";

const ACTIVITY_ICONS = [
  "providers",
  "verification",
  "orders",
  "payments",
  "complaints",
];

const ACTIVITY_STYLES: Record<string, string> = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  violet: "bg-violet-50 text-violet-600",
  amber: "bg-amber-50 text-amber-600",
};

export function RecentActivity() {
  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">

      {/* Section Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="text-[14px] font-semibold text-slate-900">
          Recent Platform Activity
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

      {/* Activity List */}
      <div className="divide-y divide-slate-100">

        {RECENT_ACTIVITY.map((item, index) => (
          <article
            key={item.title}
            className="flex items-start gap-3 py-3.5"
          >

            {/* Activity Icon */}
            <div
              className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center ${
                ACTIVITY_STYLES[item.tone]
              }`}
            >
              <DashboardIcon
                name={ACTIVITY_ICONS[index]}
                className="w-[18px] h-[18px]"
              />
            </div>

            {/* Activity Information */}
            <div className="flex-1 min-w-0">

              <div className="flex flex-wrap items-center justify-between gap-1">
                <h3 className="text-[12px] font-semibold text-slate-800">
                  {item.title}
                </h3>

                <span className="text-[10px] text-slate-400">
                  {item.time}
                </span>
              </div>

              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                {item.description}
              </p>

            </div>

          </article>
        ))}

      </div>
    </section>
  );
}
