import { SUMMARY_CARDS } from "./data";
import { DashboardIcon } from "./Icons";

const TONE_STYLES: Record<string, string> = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  violet: "bg-violet-50 text-violet-600",
  amber: "bg-amber-50 text-amber-600",
};

export function StatsCards() {
  return (
    <section
      aria-label="Platform statistics"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-4"
    >
      {SUMMARY_CARDS.map((card) => (
        <article
          key={card.label}
          className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm transition-shadow hover:shadow-md"
        >
          {/* Card Header */}
          <div className="flex items-center justify-between gap-2">

            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                TONE_STYLES[card.tone] ?? TONE_STYLES.blue
              }`}
            >
              <DashboardIcon
                name={card.icon}
                className="w-5 h-5"
              />
            </div>

            <DashboardIcon
              name="trendingUp"
              className="w-4 h-4 text-emerald-500"
            />
          </div>

          {/* Card Label */}
          <p className="mt-4 text-[12px] font-medium text-slate-500">
            {card.label}
          </p>

          {/* Card Value */}
          <h2 className="mt-1 text-[25px] font-bold tracking-tight text-slate-900">
            {card.value}
          </h2>

          {/* Monthly Growth */}
          <div className="mt-2 flex items-center flex-wrap gap-1.5">

            <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
              <DashboardIcon
                name="arrowUp"
                className="w-3 h-3"
              />

              {card.change}
            </span>

            <span className="text-[10px] text-slate-400">
              vs last month
            </span>

          </div>
        </article>
      ))}
    </section>
  );
}
