"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getUsers } from "./api";

import type {
  PlatformUser,
  UserRole,
  AccountStatus,
} from "./types";

import { requireSuperAdmin } from "../super-admin-shared/auth";
import { DashboardIcon } from "../super-admin-dashboard/Icons";

import { UserStats } from "./UserStats";
import { UserFilters } from "./UserFilters";
import { UserTable, getUserName } from "./UserTable";
import { UserPagination } from "./UserPagination";
import { UserDetailsModal } from "./UserDetailsModal";
import { UpdateStatusModal } from "./UpdateStatusModal";
import { AddAdminModal } from "./AddAdminModal";

export function UserManagementView() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [role, setRole] = useState<UserRole | "ALL">("ALL");

  const [status, setStatus] =
    useState<AccountStatus | "ALL">("ALL");

  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedUser, setSelectedUser] =
    useState<PlatformUser | null>(null);

  const [statusUser, setStatusUser] =
    useState<PlatformUser | null>(null);

  const [showAddAdmin, setShowAddAdmin] = useState(false);

  const fetchUserData = useCallback(
    async (signal?: AbortSignal) => {
      const currentUser = await requireSuperAdmin(signal);
      const response = await getUsers(undefined, signal);

      return {
        currentUserId: currentUser.id,
        users: response.users,
      };
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchUserData(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setCurrentUserId(data.currentUserId);
        setUsers(data.users);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load users."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [fetchUserData]);

  async function refreshUsers() {
    setLoading(true);
    setError("");
    setCurrentUserId("");
    setUsers([]);

    try {
      const data = await fetchUserData();

      setCurrentUserId(data.currentUserId);
      setUsers(data.users);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = users.filter((user) => {
      const matchesSearch =
        !query ||
        [
          getUserName(user),
          user.email,
          user.phone,
          user.customerProfile?.businessName,
          user.providerProfile?.legalName,
        ].some((value) =>
          value?.toLowerCase().includes(query)
        );

      const matchesRole =
        role === "ALL" || user.role === role;

      const matchesStatus =
        status === "ALL" ||
        user.accountStatus === status;

      return (
        matchesSearch &&
        matchesRole &&
        matchesStatus
      );
    });

    result.sort((a, b) => {
      if (sort === "name") {
        return getUserName(a).localeCompare(
          getUserName(b)
        );
      }

      if (sort === "oldest") {
        return (
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
        );
      }

      return (
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );
    });

    return result;
  }, [users, search, role, status, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function resetFilters() {
    setSearch("");
    setRole("ALL");
    setStatus("ALL");
    setSort("newest");
    setPage(1);
  }

  function handleSuccess(message: string) {
    setSuccess(message);
    setSelectedUser(null);
    setStatusUser(null);
    setShowAddAdmin(false);

    refreshUsers();
  }

  return (
    <div className="space-y-5">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            User Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage platform users, administrators and account access.
          </p>
        </div>

        {currentUserId && !loading && (
          <button
            type="button"
            onClick={() => setShowAddAdmin(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <DashboardIcon
              name="plus"
              className="w-4 h-4"
            />
            Add Admin
          </button>
        )}
      </div>

      {/* Success Message */}
      {success && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <span>{success}</span>

          <button
            type="button"
            aria-label="Dismiss success message"
            onClick={() => setSuccess("")}
          >
            <DashboardIcon
              name="close"
              className="w-4 h-4"
            />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5"
        >
          <h2 className="font-semibold text-red-800">
            Unable to load User Management
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={refreshUsers}
            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Try Again
          </button>
        </div>
      )}

      {!error && (
        <>
          {/* Statistics */}
          <UserStats
            users={users}
            loading={loading}
          />

          {/* User Management Table */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4">

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  All Users
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {loading
                    ? "Loading platform users..."
                    : `${filteredUsers.length} matching users`}
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={refreshUsers}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
              >
                Refresh
              </button>
            </div>

            <UserFilters
              search={search}
              role={role}
              status={status}
              onSearchChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              onRoleChange={(value) => {
                setRole(value);
                setPage(1);
              }}
              onStatusChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              onReset={resetFilters}
            />

            <div className="flex justify-end">
              <select
                aria-label="Sort users"
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-emerald-500"
              >
                <option value="newest">
                  Newest First
                </option>

                <option value="oldest">
                  Oldest First
                </option>

                <option value="name">
                  Name (A-Z)
                </option>
              </select>
            </div>

            <UserTable
              users={paginatedUsers}
              loading={loading}
              onView={setSelectedUser}
              onUpdateStatus={setStatusUser}
            />

            {!loading && (
              <UserPagination
                page={currentPage}
                pageSize={pageSize}
                total={filteredUsers.length}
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

      {/* User Details Modal */}
      {currentUserId && selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}

      {/* Account Status Modal */}
      {currentUserId && statusUser && (
        <UpdateStatusModal
          user={statusUser}
          currentUserId={currentUserId}
          onClose={() => setStatusUser(null)}
          onSuccess={handleSuccess}
        />
      )}

      {/* Add Admin Modal */}
      {currentUserId && showAddAdmin && (
        <AddAdminModal
          onClose={() => setShowAddAdmin(false)}
          onSuccess={handleSuccess}
        />
      )}

    </div>
  );
}
