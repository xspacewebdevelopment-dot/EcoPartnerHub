import type { ReactNode } from "react";

import {
  PLATFORM_GROWTH,
  REVENUE_OVERVIEW,
  MARKETPLACE_ENQUIRIES,
} from "./data";

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm min-w-0">
      <div className="flex items-center justify-between gap-2 mb-5">
        <h2 className="text-[14px] font-semibold text-slate-900">
          {title}
        </h2>

        <select
          aria-label={`${title} period`}
          defaultValue="6 Months"
          className="border border-slate-200 rounded-md px-2 py-1 text-[10px] text-slate-500 bg-white"
        >
          <option>6 Months</option>
        </select>
      </div>

      {children}
    </article>
  );
}

function PlatformGrowthChart() {
  const width = 340;
  const height = 190;
  const left = 36;
  const right = 12;
  const top = 10;
  const bottom = 25;

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const maxValue = 30000;

  const getX = (index: number) =>
    left +
    (index / (PLATFORM_GROWTH.length - 1)) * chartWidth;

  const getY = (value: number) =>
    top + chartHeight - (value / maxValue) * chartHeight;

  const series = [
    { key: "users" as const, label: "Users", color: "#059669" },
    { key: "providers" as const, label: "Providers", color: "#2563eb" },
    { key: "orders" as const, label: "Orders", color: "#8b5cf6" },
  ];

  return (
    <ChartCard title="Platform Growth">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label="Platform growth line chart"
      >
        {[0, 10000, 20000, 30000].map((value) => (
          <g key={value}>
            <line
              x1={left}
              y1={getY(value)}
              x2={width - right}
              y2={getY(value)}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />

            <text
              x={left - 7}
              y={getY(value) + 3}
              textAnchor="end"
              fontSize="9"
              fill="#94a3b8"
            >
              {value === 0 ? "0" : `${value / 1000}K`}
            </text>
          </g>
        ))}

        {series.map((item) => (
          <g key={item.key}>
            <polyline
              points={PLATFORM_GROWTH.map(
                (data, index) =>
                  `${getX(index)},${getY(data[item.key])}`
              ).join(" ")}
              fill="none"
              stroke={item.color}
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {PLATFORM_GROWTH.map((data, index) => (
              <circle
                key={data.month}
                cx={getX(index)}
                cy={getY(data[item.key])}
                r="3"
                fill="white"
                stroke={item.color}
                strokeWidth="2"
              />
            ))}
          </g>
        ))}

        {PLATFORM_GROWTH.map((data, index) => (
          <text
            key={data.month}
            x={getX(index)}
            y={height - 5}
            textAnchor="middle"
            fontSize="10"
            fill="#64748b"
          >
            {data.month}
          </text>
        ))}
      </svg>

      <div className="flex flex-wrap justify-center gap-4 mt-3">
        {series.map((item) => (
          <div
            key={item.key}
            className="flex items-center gap-1.5"
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />

            <span className="text-[10px] text-slate-500">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}

function RevenueChart() {
  const width = 340;
  const height = 190;
  const left = 35;
  const right = 10;
  const top = 10;
  const bottom = 25;

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const maxRevenue = 12;
  const slotWidth = chartWidth / REVENUE_OVERVIEW.length;

  const getY = (value: number) =>
    top + chartHeight - (value / maxRevenue) * chartHeight;

  return (
    <ChartCard title="Revenue Overview">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label="Monthly revenue bar chart"
      >
        {[0, 3, 6, 9, 12].map((value) => (
          <g key={value}>
            <line
              x1={left}
              y1={getY(value)}
              x2={width - right}
              y2={getY(value)}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />

            <text
              x={left - 6}
              y={getY(value) + 3}
              textAnchor="end"
              fontSize="9"
              fill="#94a3b8"
            >
              {value === 0 ? "0" : `${value}L`}
            </text>
          </g>
        ))}

        {REVENUE_OVERVIEW.map((data, index) => {
          const barHeight =
            (data.revenue / maxRevenue) * chartHeight;

          const x = left + index * slotWidth + slotWidth * 0.2;

          return (
            <g key={data.month}>
              <rect
                x={x}
                y={top + chartHeight - barHeight}
                width={slotWidth * 0.6}
                height={barHeight}
                rx="4"
                fill="#059669"
              />

              <text
                x={left + index * slotWidth + slotWidth / 2}
                y={height - 5}
                textAnchor="middle"
                fontSize="10"
                fill="#64748b"
              >
                {data.month}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex items-center justify-center gap-2 mt-3">
        <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" />

        <span className="text-[10px] text-slate-500">
          Monthly Revenue (INR)
        </span>
      </div>
    </ChartCard>
  );
}

function MarketplaceChart() {
  return (
    <ChartCard title="Enquiries by Marketplace">
      <div className="flex flex-wrap items-center justify-center gap-4 min-h-[190px]">

        <svg
          viewBox="0 0 160 160"
          className="w-[145px] shrink-0"
          role="img"
          aria-label="Marketplace enquiries doughnut chart"
        >
          {MARKETPLACE_ENQUIRIES.map((item, index) => {
            const offset = MARKETPLACE_ENQUIRIES
              .slice(0, index)
              .reduce((sum, entry) => sum + entry.percentage, 0);

            return (
              <circle
                key={item.name}
                cx="80"
                cy="80"
                r="60"
                fill="none"
                stroke={item.color}
                strokeWidth="23"
                pathLength="100"
                strokeDasharray={`${item.percentage} ${100 - item.percentage}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 80 80)"
              />
            );
          })}

          <text
            x="80"
            y="78"
            textAnchor="middle"
            fontSize="21"
            fontWeight="bold"
            fill="#0f172a"
          >
            8,642
          </text>

          <text
            x="80"
            y="95"
            textAnchor="middle"
            fontSize="10"
            fill="#64748b"
          >
            Total Enquiries
          </text>
        </svg>

        <div className="flex-1 min-w-[105px] space-y-3">
          {MARKETPLACE_ENQUIRIES.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />

                <span className="text-[11px] text-slate-600">
                  {item.name}
                </span>
              </div>

              <span className="text-[11px] font-semibold text-slate-900">
                {item.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  );
}

export function DashboardCharts() {
  return (
    <section
      aria-label="Dashboard analytics"
      className="grid grid-cols-1 xl:grid-cols-3 gap-4"
    >
      <PlatformGrowthChart />
      <RevenueChart />
      <MarketplaceChart />
    </section>
  );
}
