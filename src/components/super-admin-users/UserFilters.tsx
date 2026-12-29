"use client";

import {
  USER_ROLES,
  ACCOUNT_STATUSES,
} from "./types";

import type {
  UserRole,
  AccountStatus,
} from "./types";

import { DashboardIcon } from "../super-admin-dashboard/Icons";

interface UserFiltersProps {
  search: string;
  role: UserRole | "ALL";
  status: AccountStatus | "ALL";
  onSearchChange: (value: string) => void;
  onRoleChange: (value: UserRole | "ALL") => void;
  onStatusChange: (value: AccountStatus | "ALL") => void;
  onReset: () => void;
}

export function UserFilters({
  search,
  role,
  status,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onReset,
}: UserFiltersProps) {
  const selectClass =
    "rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  return (
    <div className="flex flex-col xl:flex-row gap-3">

      <div className="relative flex-1">
        <DashboardIcon
          name="search"
          className="absolute left-3 top-3 w-4 h-4 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search users"
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
          placeholder="Search by name, email or phone..."
          className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <select
        aria-label="Filter by role"
        value={role}
        onChange={(event) =>
          onRoleChange(
            event.target.value as UserRole | "ALL"
          )
        }
        className={selectClass}
      >
        <option value="ALL">All Roles</option>

        {USER_ROLES.map((item) => (
          <option key={item} value={item}>
            {item.replaceAll("_", " ")}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by account status"
        value={status}
        onChange={(event) =>
          onStatusChange(
            event.target.value as AccountStatus | "ALL"
          )
        }
        className={selectClass}
      >
        <option value="ALL">All Statuses</option>

        {ACCOUNT_STATUSES.map((item) => (
          <option key={item} value={item}>
            {item.replaceAll("_", " ")}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={onReset}
        className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
      >
        Reset Filters
      </button>

    </div>
  );
}
