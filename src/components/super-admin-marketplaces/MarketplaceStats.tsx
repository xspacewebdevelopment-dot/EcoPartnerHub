import { DashboardIcon } from "../super-admin-dashboard/Icons";
import type { Marketplace } from "./types";

interface MarketplaceStatsProps {
  marketplaces: Marketplace[];
  loading: boolean;
}

export function MarketplaceStats({
  marketplaces,
  loading,
}: MarketplaceStatsProps) {
  const totalMarketplaces = marketplaces.length;

  const totalTypes = new Set(
    marketplaces.map((item) => item.type)
  ).size;

  const totalRegions = new Set(
    marketplaces
      .map((item) =>
        item.regionCode?.trim().toUpperCase()
      )
      .filter(Boolean)
  ).size;

  const totalCurrencies = new Set(
    marketplaces
      .map((item) =>
        item.currency.trim().toUpperCase()
      )
      .filter(Boolean)
  ).size;

  const cards = [
    {
      label: "Active Marketplaces",
      value: totalMarketplaces,
      description: "Available platform marketplaces",
      icon: "marketplace" as const,
      iconStyle: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Marketplace Types",
      value: totalTypes,
      description: "Distinct marketplace types",
      icon: "services" as const,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      label: "Regions",
      value: totalRegions,
      description: "Distinct configured regions",
      icon: "marketplace" as const,
      iconStyle: "bg-violet-50 text-violet-600",
    },
    {
      label: "Currencies",
      value: totalCurrencies,
      description: "Supported currencies in use",
      icon: "payments" as const,
      iconStyle: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">
              {card.label}
            </p>

            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${card.iconStyle}`}
            >
              <DashboardIcon
                name={card.icon}
                className="h-5 w-5"
              />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-900">
            {loading ? "—" : card.value}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {card.description}
          </p>
        </div>
      ))}
    </div>
  );
}
