import { DashboardIcon } from "../super-admin-dashboard/Icons";
import type { PlatformUser } from "../super-admin-users/types";

interface ProviderStatsProps {
  providers: PlatformUser[];
  loading: boolean;
}

export function ProviderStats({
  providers,
  loading,
}: ProviderStatsProps) {
  const cards = [
    {
      label: "Total Providers",
      value: providers.length,
      description: "Registered provider accounts",
      icon: "providers" as const,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
    {
      label: "Approved Providers",
      value: providers.filter(
        (provider) =>
          provider.providerProfile?.verificationStatus === "APPROVED"
      ).length,
      description: "Successfully verified",
      icon: "verification" as const,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
    {
      label: "Pending Verification",
      value: providers.filter(
        (provider) =>
          provider.providerProfile?.verificationStatus === "PENDING"
      ).length,
      description: "Profiles with pending verification status",
      icon: "clock" as const,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      label: "Suspended Accounts",
      value: providers.filter(
        (provider) => provider.accountStatus === "SUSPENDED"
      ).length,
      description: "Suspended provider accounts",
      icon: "users" as const,
      color: "text-red-600",
      background: "bg-red-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.background} ${card.color}`}
            >
              <DashboardIcon
                name={card.icon}
                className="h-6 w-6"
              />
            </div>

            <span className="text-3xl font-bold text-slate-900">
              {loading ? "—" : card.value}
            </span>
          </div>

          <h3 className="mt-4 text-sm font-semibold text-slate-700">
            {card.label}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {card.description}
          </p>
        </div>
      ))}
    </div>
  );
}
