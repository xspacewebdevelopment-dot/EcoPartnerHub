"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  ACCOUNT_STATUSES,
} from "./types";

import type {
  PlatformUser,
  AccountStatus,
} from "./types";

import { updateUserStatus } from "./api";
import { getUserName } from "./UserTable";

interface UpdateStatusModalProps {
  user: PlatformUser;
  currentUserId: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function UpdateStatusModal({
  user,
  currentUserId,
  onClose,
  onSuccess,
}: UpdateStatusModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [status, setStatus] = useState<AccountStatus>(
    user.accountStatus
  );

  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isSelf = user.id === currentUserId;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      dialog?.close();
    };
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (
      loading ||
      isSelf ||
      !confirmed ||
      status === user.accountStatus ||
      !reason.trim()
    ) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await updateUserStatus(user.id, {
        status,
        reason: reason.trim(),
      });

      onSuccess(response.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update account status."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="update-status-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/50"
    >
      <form onSubmit={handleSubmit}>

        <div className="border-b border-slate-200 px-6 py-4">
          <h2
            id="update-status-title"
            className="text-lg font-bold text-slate-900"
          >
            Update Account Status
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage user account access
          </p>
        </div>

        <div className="space-y-4 p-6">

          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
            <p className="font-semibold text-slate-900">
              {getUserName(user)}
            </p>
            <p className="break-all text-sm text-slate-600">
              {user.email}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Current status: {user.accountStatus.replaceAll("_", " ")}
            </p>
          </div>

          {isSelf && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              You cannot change your own account status.
            </div>
          )}

          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              New Account Status
            </span>

            <select
              value={status}
              disabled={loading || isSelf}
              onChange={(event) => {
                setStatus(event.target.value as AccountStatus);
                setConfirmed(false);
              }}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
            >
              {ACCOUNT_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Reason for status change
            </span>

            <textarea
              required
              rows={3}
              value={reason}
              maxLength={500}
              disabled={loading || isSelf}
              onChange={(event) =>
                setReason(event.target.value)
              }
              placeholder="Enter the reason..."
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </label>

          {status === "SUSPENDED" && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              Suspending this account will revoke its existing
              authentication tokens and prevent authenticated access.
            </div>
          )}

          <label className="flex items-start gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={confirmed}
              disabled={loading || isSelf}
              onChange={(event) =>
                setConfirmed(event.target.checked)
              }
              className="mt-1 accent-emerald-600"
            />
            I confirm this account status change.
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              loading ||
              isSelf ||
              !confirmed ||
              !reason.trim() ||
              status === user.accountStatus
            }
            className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? "Updating..." : "Update Status"}
          </button>
        </div>

      </form>
    </dialog>
  );
}
