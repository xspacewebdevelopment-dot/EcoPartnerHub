"use client";

import { DashboardIcon } from "../super-admin-dashboard/Icons";

import {
  MARKETPLACE_TYPE_LABELS,
} from "./types";

import type {
  Marketplace,
  MarketplaceType,
} from "./types";

interface MarketplaceTableProps {
  marketplaces: Marketplace[];
  loading: boolean;
  onView: (marketplace: Marketplace) => void;
}

const TYPE_STYLES: Record<MarketplaceType, string> = {
  REGIONAL: "bg-blue-50 text-blue-700",
  INDUSTRY_VERTICAL: "bg-violet-50 text-violet-700",
  GLOBAL: "bg-emerald-50 text-emerald-700",
};

export function MarketplaceTable({
  marketplaces,
  loading,
  onView,
}: MarketplaceTableProps) {
  if (loading) {
    return (
      <div
        role="status"
        className="py-16 text-center"
      >
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-100 border-t-emerald-600" />

        <p className="mt-4 text-sm text-slate-500">
          Loading marketplaces...
        </p>
      </div>
    );
  }

  if (marketplaces.length === 0) {
    return (
      <div className="py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
          <DashboardIcon
            name="marketplace"
            className="h-7 w-7 text-slate-400"
          />
        </div>

        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          No marketplaces found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left">

        <thead>
          <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <th scope="col" className="px-4 py-3">
              Marketplace
            </th>

            <th scope="col" className="px-4 py-3">
              Type
            </th>

            <th scope="col" className="px-4 py-3">
              Region
            </th>

            <th scope="col" className="px-4 py-3">
              Currency
            </th>

            <th scope="col" className="px-4 py-3">
              Status
            </th>

            <th scope="col" className="px-4 py-3">
              Action
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {marketplaces.map((marketplace) => (
            <tr
              key={marketplace.id}
              className="transition-colors hover:bg-emerald-50/40"
            >

              <td className="px-4 py-4">
                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
                    <DashboardIcon
                      name="marketplace"
                      className="h-5 w-5 text-emerald-600"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {marketplace.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {marketplace.slug}
                    </p>
                  </div>

                </div>
              </td>

              <td className="px-4 py-4">
                <span
                  className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
                    TYPE_STYLES[marketplace.type] ??
                    "bg-slate-100 text-slate-600"
                  }`}
                >
                  {MARKETPLACE_TYPE_LABELS[
                    marketplace.type
                  ] ?? marketplace.type}
                </span>
              </td>

              <td className="px-4 py-4 text-sm text-slate-600">
                {marketplace.regionCode
                  ?.trim()
                  .toUpperCase() || "—"}
              </td>

              <td className="px-4 py-4 text-sm font-medium text-slate-700">
                {marketplace.currency
                  .trim()
                  .toUpperCase() || "—"}
              </td>

              <td className="px-4 py-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
              </td>

              <td className="px-4 py-4">
                <button
                  type="button"
                  aria-label={`View ${marketplace.name}`}
                  onClick={() => onView(marketplace)}
                  className="rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50"
                >
                  View
                </button>
              </td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
}
