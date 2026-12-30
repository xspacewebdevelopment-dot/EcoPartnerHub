"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { requireSuperAdmin } from "../super-admin-shared/auth";
import { DashboardIcon } from "../super-admin-dashboard/Icons";
import { UserPagination } from "../super-admin-users/UserPagination";

import { getMarketplaces } from "./api";
import { MarketplaceStats } from "./MarketplaceStats";
import { MarketplaceFilters } from "./MarketplaceFilters";
import { MarketplaceTable } from "./MarketplaceTable";
import { MarketplaceDetailsModal } from "./MarketplaceDetailsModal";

import { MARKETPLACE_TYPE_LABELS } from "./types";

import type {
  Marketplace,
  MarketplaceTypeFilter,
  MarketplaceSort,
} from "./types";

export function MarketplaceManagementView() {
  const [marketplaces, setMarketplaces] = useState<Marketplace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [type, setType] = useState<MarketplaceTypeFilter>("ALL");
  const [region, setRegion] = useState("ALL");
  const [currency, setCurrency] = useState("ALL");
  const [sort, setSort] = useState<MarketplaceSort>("name-asc");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedMarketplace, setSelectedMarketplace] =
    useState<Marketplace | null>(null);

  const fetchMarketplaceData = useCallback(
    async (signal?: AbortSignal) => {
      await requireSuperAdmin(signal);

      const response = await getMarketplaces(signal);

      return response.data;
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchMarketplaceData(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setMarketplaces(data);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load marketplaces."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [fetchMarketplaceData]);

  async function refreshMarketplaces() {
    setLoading(true);
    setError("");
    setMarketplaces([]);
    setSelectedMarketplace(null);
    setPage(1);

    try {
      const data = await fetchMarketplaceData();

      setMarketplaces(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load marketplaces."
      );
    } finally {
      setLoading(false);
    }
  }

  const regions = useMemo(() => {
    return Array.from(
      new Set(
        marketplaces
          .map((item) =>
            item.regionCode?.trim().toUpperCase() || ""
          )
          .filter(Boolean)
      )
    ).sort();
  }, [marketplaces]);

  const currencies = useMemo(() => {
    return Array.from(
      new Set(
        marketplaces
          .map((item) =>
            item.currency.trim().toUpperCase()
          )
          .filter(Boolean)
      )
    ).sort();
  }, [marketplaces]);

  const filteredMarketplaces = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = marketplaces.filter((item) => {
      const regionCode =
        item.regionCode?.trim().toUpperCase() || "";

      const currencyCode =
        item.currency.trim().toUpperCase();

      const searchableText = [
        item.name,
        item.slug,
        item.description || "",
        item.type,
        MARKETPLACE_TYPE_LABELS[item.type],
        regionCode,
        currencyCode,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesType =
        type === "ALL" || item.type === type;

      const matchesRegion =
        region === "ALL" ||
        (region === "NO_REGION"
          ? !regionCode
          : regionCode === region);

      const matchesCurrency =
        currency === "ALL" ||
        currencyCode === currency;

      return (
        matchesSearch &&
        matchesType &&
        matchesRegion &&
        matchesCurrency
      );
    });

    return filtered.sort((a, b) => {
      const compareNames = a.name.localeCompare(b.name);

      switch (sort) {
        case "name-desc":
          return b.name.localeCompare(a.name);

        case "type":
          return (
            a.type.localeCompare(b.type) ||
            compareNames
          );

        case "region":
          return (
            (a.regionCode || "")
              .trim()
              .toUpperCase()
              .localeCompare(
                (b.regionCode || "").trim().toUpperCase()
              ) || compareNames
          );

        case "name-asc":
        default:
          return compareNames;
      }
    });
  }, [marketplaces, search, type, region, currency, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMarketplaces.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedMarketplaces = filteredMarketplaces.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function resetFilters() {
    setSearch("");
    setType("ALL");
    setRegion("ALL");
    setCurrency("ALL");
    setSort("name-asc");
    setPage(1);
  }

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Marketplace Management
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          View and explore active platform marketplaces,
          regional coverage and supported currencies.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5"
        >
          <h2 className="font-semibold text-red-800">
            Unable to load Marketplace Management
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={refreshMarketplaces}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <MarketplaceStats
            marketplaces={marketplaces}
            loading={loading}
          />

          <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
            <DashboardIcon
              name="marketplace"
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
            />

            <div>
              <p className="text-sm font-semibold text-emerald-800">
                Active Marketplace Catalog
              </p>

              <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                This section displays active marketplaces.
                Marketplace creation, editing and status
                management require dedicated admin APIs.
              </p>
            </div>
          </div>

          <section className="rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 p-5">

              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Marketplace Directory
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Browse and filter available marketplaces.
                  </p>
                </div>

                {!loading && (
                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    {filteredMarketplaces.length} results
                  </span>
                )}
              </div>

              <MarketplaceFilters
                search={search}
                type={type}
                region={region}
                currency={currency}
                sort={sort}
                regions={regions}
                currencies={currencies}
                loading={loading}
                onSearchChange={(value) => {
                  setSearch(value);
                  setPage(1);
                }}
                onTypeChange={(value) => {
                  setType(value);
                  setPage(1);
                }}
                onRegionChange={(value) => {
                  setRegion(value);
                  setPage(1);
                }}
                onCurrencyChange={(value) => {
                  setCurrency(value);
                  setPage(1);
                }}
                onSortChange={(value) => {
                  setSort(value);
                  setPage(1);
                }}
                onReset={resetFilters}
                onRefresh={refreshMarketplaces}
              />

            </div>

            <MarketplaceTable
              marketplaces={paginatedMarketplaces}
              loading={loading}
              onView={setSelectedMarketplace}
            />

            {!loading && (
              <div className="border-t border-slate-100 px-5">
                <UserPagination
                  page={currentPage}
                  pageSize={pageSize}
                  total={filteredMarketplaces.length}
                  itemLabel="marketplaces"
                  onPageChange={setPage}
                  onPageSizeChange={(size) => {
                    setPageSize(size);
                    setPage(1);
                  }}
                />
              </div>
            )}

          </section>
        </>
      )}

      {selectedMarketplace && !error && !loading && (
        <MarketplaceDetailsModal
          marketplace={selectedMarketplace}
          onClose={() => setSelectedMarketplace(null)}
        />
      )}

    </div>
  );
}
