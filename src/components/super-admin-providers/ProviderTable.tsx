"use client";

import type { PlatformUser } from "../super-admin-users/types";

interface ProviderTableProps {
  providers: PlatformUser[];
  loading: boolean;
  onView: (provider: PlatformUser) => void;
  onUpdateStatus: (provider: PlatformUser) => void;
}

export function getProviderName(provider: PlatformUser) {
  return (
    provider.providerProfile?.displayName ||
    provider.providerProfile?.legalName ||
    provider.email.split("@")[0]
  );
}

function formatStatus(status: string) {
  return status
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    ACTIVE: "bg-emerald-50 text-emerald-700",
    APPROVED: "bg-emerald-50 text-emerald-700",
    PENDING: "bg-amber-50 text-amber-700",
    PENDING_VERIFICATION: "bg-amber-50 text-amber-700",
    INFO_REQUESTED: "bg-blue-50 text-blue-700",
    SUSPENDED: "bg-red-50 text-red-700",
    REJECTED: "bg-red-50 text-red-700",
    RESTRICTED: "bg-orange-50 text-orange-700",
    EXPIRED: "bg-slate-100 text-slate-600",
    CANCELLED: "bg-slate-100 text-slate-600",
    DEACTIVATED: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
        colors[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

export function ProviderTable({
  providers,
  loading,
  onView,
  onUpdateStatus,
}: ProviderTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[1100px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-4">Provider</th>
            <th className="px-5 py-4">Verification</th>
            <th className="px-5 py-4">Membership</th>
            <th className="px-5 py-4">Account Status</th>
            <th className="px-5 py-4">Joined Date</th>
            <th className="px-5 py-4">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 bg-white">
          {loading ? (
            <tr>
              <td
                colSpan={6}
                className="px-5 py-16 text-center text-slate-500"
              >
                Loading providers...
              </td>
            </tr>
          ) : providers.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                className="px-5 py-16 text-center"
              >
                <p className="font-semibold text-slate-700">
                  No providers found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Try changing your search or filters.
                </p>
              </td>
            </tr>
          ) : (
            providers.map((provider) => {
              const name = getProviderName(provider);
              const profile = provider.providerProfile;

              const initials = name
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => word.charAt(0).toUpperCase())
                .join("");

              return (
                <tr
                  key={provider.id}
                  className="transition-colors hover:bg-emerald-50/30"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
                        {initials}
                      </div>

                      <div>
                        <p className="font-semibold text-slate-900">
                          {name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {provider.email}
                        </p>

                        {provider.phone && (
                          <p className="mt-1 text-xs text-slate-500">
                            {provider.phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge
                      status={profile?.verificationStatus || "NO_PROFILE"}
                    />

                    {profile?.verificationLevel != null && (
                      <p className="mt-1 text-xs text-slate-500">
                        Level {profile.verificationLevel}
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge
                      status={profile?.membershipStatus || "NO_PROFILE"}
                    />
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={provider.accountStatus} />
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {new Date(provider.createdAt).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onView(provider)}
                        className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                      >
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => onUpdateStatus(provider)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Update Status
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
