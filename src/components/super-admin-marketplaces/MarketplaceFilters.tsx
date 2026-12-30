"use client";

import { DashboardIcon } from "../super-admin-dashboard/Icons";

import {
  MARKETPLACE_TYPES,
  MARKETPLACE_TYPE_LABELS,
} from "./types";

import type {
  MarketplaceTypeFilter,
  MarketplaceSort,
} from "./types";

interface MarketplaceFiltersProps {
  search: string;
  type: MarketplaceTypeFilter;
  region: string;
  currency: string;
  sort: MarketplaceSort;
  regions: string[];
  currencies: string[];
  loading: boolean;
  onSearchChange: (value: string) => void;
  onTypeChange: (value: MarketplaceTypeFilter) => void;
  onRegionChange: (value: string) => void;
  onCurrencyChange: (value: string) => void;
  onSortChange: (value: MarketplaceSort) => void;
  onReset: () => void;
  onRefresh: () => void;
}

const selectClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

export function MarketplaceFilters({
  search,
  type,
  region,
  currency,
  sort,
  regions,
  currencies,
  loading,
  onSearchChange,
  onTypeChange,
  onRegionChange,
  onCurrencyChange,
  onSortChange,
  onReset,
  onRefresh,
}: MarketplaceFiltersProps) {
  return (
    <div className="space-y-4">

      <div className="relative">
        <DashboardIcon
          name="search"
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search marketplaces"
          placeholder="Search marketplaces..."
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
          className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">

        <select
          aria-label="Marketplace type"
          value={type}
          onChange={(event) =>
            onTypeChange(
              event.target.value as MarketplaceTypeFilter
            )
          }
          className={selectClass}
        >
          <option value="ALL">All Types</option>

          {MARKETPLACE_TYPES.map((item) => (
            <option key={item} value={item}>
              {MARKETPLACE_TYPE_LABELS[item]}
            </option>
          ))}
        </select>

        <select
          aria-label="Marketplace region"
          value={region}
          onChange={(event) =>
            onRegionChange(event.target.value)
          }
          className={selectClass}
        >
          <option value="ALL">All Regions</option>
          <option value="NO_REGION">
            No Region Specified
          </option>

          {regions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          aria-label="Marketplace currency"
          value={currency}
          onChange={(event) =>
            onCurrencyChange(event.target.value)
          }
          className={selectClass}
        >
          <option value="ALL">All Currencies</option>

          {currencies.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort marketplaces"
          value={sort}
          onChange={(event) =>
            onSortChange(
              event.target.value as MarketplaceSort
            )
          }
          className={selectClass}
        >
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
          <option value="type">Marketplace Type</option>
          <option value="region">Region</option>
        </select>

      </div>

      <div className="flex flex-wrap justify-end gap-2">

        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Reset Filters
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={onRefresh}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>

      </div>

    </div>
  );
}
