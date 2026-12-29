"use client";

import type {
  PlatformUser,
  UserRole,
  AccountStatus,
} from "./types";

interface UserTableProps {
  users: PlatformUser[];
  loading: boolean;
  onView: (user: PlatformUser) => void;
  onUpdateStatus: (user: PlatformUser) => void;
}

const ROLE_STYLES: Record<UserRole, string> = {
  CUSTOMER: "bg-blue-50 text-blue-700",
  PROVIDER: "bg-emerald-50 text-emerald-700",
  ADMIN: "bg-violet-50 text-violet-700",
  SUPER_ADMIN: "bg-indigo-50 text-indigo-700",
};

const STATUS_STYLES: Record<AccountStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700",
  SUSPENDED: "bg-red-50 text-red-700",
  PENDING_VERIFICATION: "bg-amber-50 text-amber-700",
  DEACTIVATED: "bg-slate-100 text-slate-600",
  RESTRICTED: "bg-orange-50 text-orange-700",
};

export function getUserName(user: PlatformUser) {
  return (
    user.customerProfile?.fullName ||
    user.providerProfile?.displayName ||
    user.providerProfile?.legalName ||
    user.email.split("@")[0]
  );
}

export function UserTable({
  users,
  loading,
  onView,
  onUpdateStatus,
}: UserTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[1050px] text-left text-sm">

        <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
          <tr>
            {[
              "User",
              "Role",
              "Account Status",
              "Verification",
              "Joined Date",
              "Actions",
            ].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="px-4 py-4 whitespace-nowrap"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 bg-white">

          {loading ? (
            <tr>
              <td
                colSpan={6}
                className="px-4 py-16 text-center text-slate-500"
              >
                Loading users...
              </td>
            </tr>
          ) : users.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                className="px-4 py-16 text-center text-slate-500"
              >
                No users found.
              </td>
            </tr>
          ) : (
            users.map((user) => (
              <tr
                key={user.id}
                className="hover:bg-emerald-50/30 transition-colors"
              >
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 shrink-0 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      {getUserName(user)
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>

                    <div>
                      <p className="font-semibold text-slate-900">
                        {getUserName(user)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {user.email}
                      </p>

                      {user.phone && (
                        <p className="mt-1 text-xs text-slate-400">
                          {user.phone}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-4 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${ROLE_STYLES[user.role]}`}
                  >
                    {user.role.replaceAll("_", " ")}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${STATUS_STYLES[user.accountStatus]}`}
                  >
                    {user.accountStatus.replaceAll("_", " ")}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <div className="space-y-1 text-xs">
                    <p
                      className={
                        user.isEmailVerified
                          ? "text-emerald-600"
                          : "text-slate-400"
                      }
                    >
                      Email: {user.isEmailVerified
                        ? "Verified"
                        : "Unverified"}
                    </p>

                    <p
                      className={
                        user.isPhoneVerified
                          ? "text-emerald-600"
                          : "text-slate-400"
                      }
                    >
                      Phone: {user.isPhoneVerified
                        ? "Verified"
                        : "Unverified"}
                    </p>
                  </div>
                </td>

                <td className="px-4 py-4 whitespace-nowrap text-xs text-slate-600">
                  {new Date(user.createdAt).toLocaleDateString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </td>

                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">

                    <button
                      type="button"
                      onClick={() => onView(user)}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      View
                    </button>

                    <button
                      type="button"
                      onClick={() => onUpdateStatus(user)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                    >
                      Update Status
                    </button>

                  </div>
                </td>
              </tr>
            ))
          )}

        </tbody>
      </table>
    </div>
  );
}
