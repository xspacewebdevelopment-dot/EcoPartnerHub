import type { PlatformUser } from "./types";
import { DashboardIcon } from "../super-admin-dashboard/Icons";

interface UserStatsProps {
  users: PlatformUser[];
  loading: boolean;
}

export function UserStats({
  users,
  loading,
}: UserStatsProps) {
  const stats = [
    {
      label: "Total Users",
      value: users.length,
      icon: "users",
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Active Users",
      value: users.filter(
        (user) => user.accountStatus === "ACTIVE"
      ).length,
      icon: "check",
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Suspended Users",
      value: users.filter(
        (user) => user.accountStatus === "SUSPENDED"
      ).length,
      icon: "close",
      tone: "bg-red-50 text-red-600",
    },
    {
      label: "Total Admins",
      value: users.filter(
        (user) =>
          user.role === "ADMIN" ||
          user.role === "SUPER_ADMIN"
      ).length,
      icon: "verification",
      tone: "bg-violet-50 text-violet-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.tone}`}
          >
            <DashboardIcon
              name={stat.icon}
              className="w-5 h-5"
            />
          </div>

          <p className="mt-4 text-sm font-medium text-slate-500">
            {stat.label}
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {loading
              ? "—"
              : stat.value.toLocaleString("en-IN")}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Platform overview
          </p>
        </div>
      ))}
    </div>
  );
}
