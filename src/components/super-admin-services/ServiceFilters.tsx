"use client";

import { DashboardIcon } from "../super-admin-dashboard/Icons";

import type {
  ServiceCategory,
  ServiceSort,
} from "./types";

interface ServiceFiltersProps {
  search: string;
  categoryId: string;
  sort: ServiceSort;
  categories: ServiceCategory[];
  loading: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: ServiceSort) => void;
  onReset: () => void;
  onRefresh: () => void;
}

const selectClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

export function ServiceFilters({
  search,
  categoryId,
  sort,
  categories,
  loading,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onReset,
  onRefresh,
}: ServiceFiltersProps) {
  return (
    <div className="space-y-4">

      <div className="relative">

        <DashboardIcon
          name="search"
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search services"
          placeholder="Search services..."
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
          className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />

      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        <select
          aria-label="Service category"
          value={categoryId}
          onChange={(event) =>
            onCategoryChange(event.target.value)
          }
          className={selectClass}
        >
          <option value="ALL">
            All Categories
          </option>

          {categories.map((category) => (
            <option
              key={category.id}
              value={category.id}
            >
              {category.name}
            </option>
          ))}

        </select>

        <select
          aria-label="Sort services"
          value={sort}
          onChange={(event) =>
            onSortChange(
              event.target.value as ServiceSort
            )
          }
          className={selectClass}
        >
          <option value="display-order">
            Display Order
          </option>

          <option value="name-asc">
            Name (A-Z)
          </option>

          <option value="name-desc">
            Name (Z-A)
          </option>

          <option value="category">
            Category
          </option>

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
