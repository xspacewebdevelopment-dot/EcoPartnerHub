"use client";

import { useEffect, useRef } from "react";
import type { PlatformUser } from "./types";
import { getUserName } from "./UserTable";
import { DashboardIcon } from "../super-admin-dashboard/Icons";

interface UserDetailsModalProps {
  user: PlatformUser;
  title?: string;
  onClose: () => void;
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
      <p className="text-xs text-slate-500">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium text-slate-800">
        {value ?? "Not provided"}
      </p>
    </div>
  );
}

export function UserDetailsModal({
  user,
  title = "User Details",
  onClose,
}: UserDetailsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="user-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/50"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <div>
          <h2
            id="user-details-title"
            className="text-lg font-bold text-slate-900"
          >
            {title}
          </h2>
          <p className="text-xs text-slate-500">
            Account and profile information
          </p>
        </div>

        <button
          type="button"
          aria-label={`Close ${title.toLowerCase()}`}
          onClick={onClose}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <DashboardIcon
            name="close"
            className="w-5 h-5"
          />
        </button>
      </div>

      <div className="space-y-5 p-6">

        <div className="flex items-center gap-4 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xl font-bold text-white">
            {getUserName(user).slice(0, 2).toUpperCase()}
          </div>

          <div className="min-w-0">
            <h3 className="break-words text-lg font-bold text-slate-900">
              {getUserName(user)}
            </h3>
            <p className="break-all text-sm text-slate-600">
              {user.email}
            </p>
          </div>
        </div>

        <section>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            Account Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Detail label="User ID" value={user.id} />
            <Detail label="Email" value={user.email} />
            <Detail label="Phone" value={user.phone} />
            <Detail
              label="Role"
              value={user.role.replaceAll("_", " ")}
            />
            <Detail
              label="Account Status"
              value={user.accountStatus.replaceAll("_", " ")}
            />
            <Detail
              label="Joined Date"
              value={new Date(user.createdAt).toLocaleDateString("en-IN")}
            />
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            Verification Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Detail
              label="Email Verification"
              value={user.isEmailVerified ? "Verified" : "Unverified"}
            />
            <Detail
              label="Phone Verification"
              value={user.isPhoneVerified ? "Verified" : "Unverified"}
            />
          </div>
        </section>

        {user.customerProfile && (
          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Customer Profile
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Detail
                label="Full Name"
                value={user.customerProfile.fullName}
              />
              <Detail
                label="Business Name"
                value={user.customerProfile.businessName}
              />
              <Detail
                label="City"
                value={user.customerProfile.city}
              />
            </div>
          </section>
        )}

        {user.providerProfile && (
          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Provider Profile
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Detail
                label="Display Name"
                value={user.providerProfile.displayName}
              />
              <Detail
                label="Legal Name"
                value={user.providerProfile.legalName}
              />
              <Detail
                label="Verification Status"
                value={user.providerProfile.verificationStatus}
              />
              <Detail
                label="Verification Level"
                value={user.providerProfile.verificationLevel}
              />
              <Detail
                label="Membership Status"
                value={user.providerProfile.membershipStatus}
              />
            </div>
          </section>
        )}

      </div>

      <div className="flex justify-end border-t border-slate-200 px-6 py-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Close
        </button>
      </div>
    </dialog>
  );
}
