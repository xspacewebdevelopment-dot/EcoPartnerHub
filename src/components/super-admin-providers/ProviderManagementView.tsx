"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { requireSuperAdmin } from "../super-admin-shared/auth";

import type {
  PlatformUser,
  AccountStatus,
} from "../super-admin-users/types";

import { UserDetailsModal } from "../super-admin-users/UserDetailsModal";
import { UpdateStatusModal } from "../super-admin-users/UpdateStatusModal";
import { UserPagination } from "../super-admin-users/UserPagination";

import { getProviders } from "./api";
import { ProviderStats } from "./ProviderStats";
import { ProviderFilters } from "./ProviderFilters";
import { ProviderTable, getProviderName } from "./ProviderTable";

import type {
  VerificationFilter,
  MembershipFilter,
  ProviderSort,
} from "./types";

export function ProviderManagementView() {
  const [providers, setProviders] = useState<PlatformUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [verification, setVerification] =
    useState<VerificationFilter>("ALL");

  const [membership, setMembership] =
    useState<MembershipFilter>("ALL");

  const [accountStatus, setAccountStatus] =
    useState<AccountStatus | "ALL">("ALL");

  const [sort, setSort] = useState<ProviderSort>("newest");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedProvider, setSelectedProvider] =
    useState<PlatformUser | null>(null);

  const [statusProvider, setStatusProvider] =
    useState<PlatformUser | null>(null);

  const fetchProviderData = useCallback(
    async (signal?: AbortSignal) => {
      const currentUser = await requireSuperAdmin(signal);
      const response = await getProviders(signal);

      return {
        currentUserId: currentUser.id,
        providers: response.users,
      };
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchProviderData(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setCurrentUserId(data.currentUserId);
        setProviders(data.providers);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load providers."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [fetchProviderData]);

  async function refreshProviders() {
    setLoading(true);
    setError("");
    setCurrentUserId("");
    setProviders([]);

    try {
      const data = await fetchProviderData();

      setCurrentUserId(data.currentUserId);
      setProviders(data.providers);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load providers."
      );
    } finally {
      setLoading(false);
    }
  }

  const filteredProviders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return providers
      .filter((provider) => {
        const profile = provider.providerProfile;

        const searchableText = [
          getProviderName(provider),
          profile?.legalName,
          provider.email,
          provider.phone,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchesSearch =
          !query || searchableText.includes(query);

        const matchesVerification =
          verification === "ALL" ||
          (verification === "NO_PROFILE"
            ? !profile
            : profile?.verificationStatus === verification);

        const matchesMembership =
          membership === "ALL" ||
          (membership === "NO_PROFILE"
            ? !profile
            : profile?.membershipStatus === membership);

        const matchesAccountStatus =
          accountStatus === "ALL" ||
          provider.accountStatus === accountStatus;

        return (
          matchesSearch &&
          matchesVerification &&
          matchesMembership &&
          matchesAccountStatus
        );
      })
      .sort((first, second) => {
        if (sort === "name") {
          return getProviderName(first).localeCompare(
            getProviderName(second)
          );
        }

        const firstDate = new Date(first.createdAt).getTime();
        const secondDate = new Date(second.createdAt).getTime();

        return sort === "oldest"
          ? firstDate - secondDate
          : secondDate - firstDate;
      });
  }, [providers, search, verification, membership, accountStatus, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProviders.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedProviders = filteredProviders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function resetFilters() {
    setSearch("");
    setVerification("ALL");
    setMembership("ALL");
    setAccountStatus("ALL");
    setSort("newest");
    setPage(1);
  }

  function handleSuccess(message: string) {
    setSuccess(message);
    setStatusProvider(null);
    void refreshProviders();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Provider Management
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage provider accounts, verification information
          and membership status.
        </p>
      </div>

      {success && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-white p-6"
        >
          <h2 className="font-semibold text-red-700">
            Unable to load Provider Management
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void refreshProviders()}
            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <ProviderStats
            providers={providers}
            loading={loading}
          />

          <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All Providers
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View and manage registered provider accounts.
              </p>
            </div>

            <ProviderFilters
              search={search}
              verification={verification}
              membership={membership}
              accountStatus={accountStatus}
              sort={sort}
              loading={loading}
              onSearchChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              onVerificationChange={(value) => {
                setVerification(value);
                setPage(1);
              }}
              onMembershipChange={(value) => {
                setMembership(value);
                setPage(1);
              }}
              onAccountStatusChange={(value) => {
                setAccountStatus(value);
                setPage(1);
              }}
              onSortChange={(value) => {
                setSort(value);
                setPage(1);
              }}
              onReset={resetFilters}
              onRefresh={() => {
                setSuccess("");
                void refreshProviders();
              }}
            />

            <ProviderTable
              providers={paginatedProviders}
              loading={loading}
              onView={setSelectedProvider}
              onUpdateStatus={setStatusProvider}
            />

            {!loading && (
              <UserPagination
                page={currentPage}
                pageSize={pageSize}
                total={filteredProviders.length}
                itemLabel="providers"
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            )}
          </section>
        </>
      )}

      {selectedProvider && currentUserId && (
        <UserDetailsModal
          user={selectedProvider}
          title="Provider Details"
          onClose={() => setSelectedProvider(null)}
        />
      )}

      {statusProvider && currentUserId && (
        <UpdateStatusModal
          user={statusProvider}
          currentUserId={currentUserId}
          onClose={() => setStatusProvider(null)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
