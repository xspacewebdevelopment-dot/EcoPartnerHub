"use client";

import { DashboardIcon } from "../super-admin-dashboard/Icons";
import {
  ACCOUNT_STATUSES,
  type AccountStatus,
} from "../super-admin-users/types";

import {
  VERIFICATION_STATUSES,
  MEMBERSHIP_STATUSES,
  type VerificationFilter,
  type MembershipFilter,
  type ProviderSort,
} from "./types";

interface ProviderFiltersProps {
  search: string;
  verification: VerificationFilter;
  membership: MembershipFilter;
  accountStatus: AccountStatus | "ALL";
  sort: ProviderSort;
  loading: boolean;
  onSearchChange: (value: string) => void;
  onVerificationChange: (value: VerificationFilter) => void;
  onMembershipChange: (value: MembershipFilter) => void;
  onAccountStatusChange: (value: AccountStatus | "ALL") => void;
  onSortChange: (value: ProviderSort) => void;
  onReset: () => void;
  onRefresh: () => void;
}

const selectClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function ProviderFilters(props: ProviderFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <DashboardIcon
          name="search"
          className="absolute left-3 top-3 h-5 w-5 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search providers"
          value={props.search}
          onChange={(event) =>
            props.onSearchChange(event.target.value)
          }
          placeholder="Search by provider name, email or phone..."
          className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <select
          aria-label="Verification status"
          className={selectClass}
          value={props.verification}
          onChange={(event) =>
            props.onVerificationChange(
              event.target.value as VerificationFilter
            )
          }
        >
          <option value="ALL">All Verification Statuses</option>
          <option value="NO_PROFILE">No Profile</option>

          {VERIFICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {formatLabel(status)}
            </option>
          ))}
        </select>

        <select
          aria-label="Membership status"
          className={selectClass}
          value={props.membership}
          onChange={(event) =>
            props.onMembershipChange(
              event.target.value as MembershipFilter
            )
          }
        >
          <option value="ALL">All Membership Statuses</option>
          <option value="NO_PROFILE">No Profile</option>

          {MEMBERSHIP_STATUSES.map((status) => (
            <option key={status} value={status}>
              {formatLabel(status)}
            </option>
          ))}
        </select>

        <select
          aria-label="Account status"
          className={selectClass}
          value={props.accountStatus}
          onChange={(event) =>
            props.onAccountStatusChange(
              event.target.value as AccountStatus | "ALL"
            )
          }
        >
          <option value="ALL">All Account Statuses</option>

          {ACCOUNT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {formatLabel(status)}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort providers"
          className={selectClass}
          value={props.sort}
          onChange={(event) =>
            props.onSortChange(
              event.target.value as ProviderSort
            )
          }
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name">Provider Name A-Z</option>
        </select>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={props.onReset}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Reset Filters
        </button>

        <button
          type="button"
          onClick={props.onRefresh}
          disabled={props.loading}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {props.loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>
    </div>
  );
}
