import { DashboardIcon } from "../super-admin-dashboard/Icons";

import type {
  Service,
  Category,
} from "./types";

interface ServiceStatsProps {
  services: Service[];
  categories: Category[];
  loading: boolean;
}

export function ServiceStats({
  services,
  categories,
  loading,
}: ServiceStatsProps) {
  const uniqueCategories = Array.from(
    new Map(
      categories.map((category) => [
        category.id,
        category,
      ])
    ).values()
  );

  const totalServices = services.length;

  const totalCategories = uniqueCategories.length;

  const rootCategories = uniqueCategories.filter(
    (category) => category.parentId === null
  ).length;

  const subcategories = uniqueCategories.filter(
    (category) => category.parentId !== null
  ).length;

  const cards = [
    {
      label: "Active Services",
      value: totalServices,
      description: "Available platform services",
      icon: "services" as const,
      iconStyle: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Active Categories",
      value: totalCategories,
      description: "Available service categories",
      icon: "database" as const,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      label: "Root Categories",
      value: rootCategories,
      description: "Top-level categories",
      icon: "marketplace" as const,
      iconStyle: "bg-violet-50 text-violet-600",
    },
    {
      label: "Subcategories",
      value: subcategories,
      description: "Categories with a parent",
      icon: "activity" as const,
      iconStyle: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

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
