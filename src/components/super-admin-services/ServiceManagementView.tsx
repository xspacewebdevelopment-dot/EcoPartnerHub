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

import { getServices, getCategories } from "./api";
import { ServiceStats } from "./ServiceStats";
import { ServiceFilters } from "./ServiceFilters";
import { ServiceTable } from "./ServiceTable";
import { ServiceDetailsModal } from "./ServiceDetailsModal";

import type {
  Service,
  Category,
  ServiceCategory,
  ServiceSort,
} from "./types";

export function ServiceManagementView() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("ALL");

  const [sort, setSort] =
    useState<ServiceSort>("display-order");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedService, setSelectedService] =
    useState<Service | null>(null);

  const fetchServiceData = useCallback(
    async (signal?: AbortSignal) => {
      await requireSuperAdmin(signal);

      const [servicesResponse, categoriesResponse] =
        await Promise.all([
          getServices(signal),
          getCategories(signal),
        ]);

      return {
        services: servicesResponse.data,
        categories: categoriesResponse.data,
      };
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchServiceData(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setServices(data.services);
        setCategories(data.categories);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load service management."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [fetchServiceData]);

  async function refreshServices() {
    setLoading(true);
    setError("");
    setServices([]);
    setCategories([]);
    setSelectedService(null);
    setPage(1);

    try {
      const data = await fetchServiceData();

      setServices(data.services);
      setCategories(data.categories);

      if (
        categoryId !== "ALL" &&
        !data.categories.some(
          (category) => category.id === categoryId
        ) &&
        !data.services.some(
          (service) => service.category.id === categoryId
        )
      ) {
        setCategoryId("ALL");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load service management."
      );
    } finally {
      setLoading(false);
    }
  }

  const categoryOptions = useMemo(() => {
    const options = new Map<string, ServiceCategory>();

    categories.forEach((category) => {
      options.set(category.id, {
        id: category.id,
        name: category.name,
        slug: category.slug,
      });
    });

    services.forEach((service) => {
      options.set(
        service.category.id,
        service.category
      );
    });

    return Array.from(options.values()).sort(
      (a, b) => a.name.localeCompare(b.name)
    );
  }, [categories, services]);

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = services.filter((service) => {
      const searchableText = [
        service.name,
        service.slug,
        service.shortDescription || "",
        service.description || "",
        service.category.name,
        service.category.slug,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesCategory =
        categoryId === "ALL" ||
        service.category.id === categoryId;

      return matchesSearch && matchesCategory;
    });

    return filtered.sort((a, b) => {
      const compareNames =
        a.name.localeCompare(b.name) ||
        a.id.localeCompare(b.id);

      switch (sort) {
        case "name-asc":
          return compareNames;

        case "name-desc":
          return (
            b.name.localeCompare(a.name) ||
            a.id.localeCompare(b.id)
          );

        case "category":
          return (
            a.category.name.localeCompare(
              b.category.name
            ) || compareNames
          );

        case "display-order":
        default:
          return (
            a.displayOrder - b.displayOrder ||
            compareNames
          );
      }
    });
  }, [services, search, categoryId, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredServices.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedServices = filteredServices.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function resetFilters() {
    setSearch("");
    setCategoryId("ALL");
    setSort("display-order");
    setPage(1);
  }

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Service Management
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          View and explore active platform services,
          categories and service catalog information.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5"
        >
          <h2 className="font-semibold text-red-800">
            Unable to load Service Management
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={refreshServices}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <ServiceStats
            services={services}
            categories={categories}
            loading={loading}
          />

          <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

            <DashboardIcon
              name="services"
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
            />

            <div>
              <p className="text-sm font-semibold text-emerald-800">
                Active Service Catalog
              </p>

              <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                This section displays active services
                and category information. Service and
                category creation, editing and status
                management require dedicated admin APIs.
              </p>
            </div>

          </div>

          <section className="rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 p-5">

              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Service Directory
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Browse and filter available services.
                  </p>
                </div>

                {!loading && (
                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    {filteredServices.length} results
                  </span>
                )}

              </div>

              <ServiceFilters
                search={search}
                categoryId={categoryId}
                sort={sort}
                categories={categoryOptions}
                loading={loading}
                onSearchChange={(value) => {
                  setSearch(value);
                  setPage(1);
                }}
                onCategoryChange={(value) => {
                  setCategoryId(value);
                  setPage(1);
                }}
                onSortChange={(value) => {
                  setSort(value);
                  setPage(1);
                }}
                onReset={resetFilters}
                onRefresh={refreshServices}
              />

            </div>

            <ServiceTable
              services={paginatedServices}
              loading={loading}
              onView={setSelectedService}
            />

            {!loading && (
              <div className="border-t border-slate-100 px-5">

                <UserPagination
                  page={currentPage}
                  pageSize={pageSize}
                  total={filteredServices.length}
                  itemLabel="services"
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

      {selectedService && !error && !loading && (
        <ServiceDetailsModal
          service={selectedService}
          onClose={() => setSelectedService(null)}
        />
      )}

    </div>
  );
}
