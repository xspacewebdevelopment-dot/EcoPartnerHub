"use client";

import { useEffect, useRef } from "react";

import { DashboardIcon } from "../super-admin-dashboard/Icons";

import { MARKETPLACE_TYPE_LABELS } from "./types";
import type { Marketplace } from "./types";

interface MarketplaceDetailsModalProps {
  marketplace: Marketplace;
  onClose: () => void;
}

export function MarketplaceDetailsModal({
  marketplace,
  onClose,
}: MarketplaceDetailsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  const marketplaceType =
    MARKETPLACE_TYPE_LABELS[marketplace.type] ??
    marketplace.type;

  const details = [
    {
      label: "Marketplace Name",
      value: marketplace.name,
    },
    {
      label: "Slug",
      value: marketplace.slug,
    },
    {
      label: "Marketplace Type",
      value: marketplaceType,
    },
    {
      label: "Region Code",
      value:
        marketplace.regionCode
          ?.trim()
          .toUpperCase() || "Not specified",
    },
    {
      label: "Currency",
      value:
        marketplace.currency
          .trim()
          .toUpperCase() || "Not specified",
    },
    {
      label: "Status",
      value: "Active",
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="marketplace-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/50"
    >

      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
            <DashboardIcon
              name="marketplace"
              className="h-6 w-6 text-emerald-600"
            />
          </div>

          <div>
            <h2
              id="marketplace-details-title"
              className="text-lg font-bold text-slate-900"
            >
              Marketplace Details
            </h2>

            <p className="text-xs text-slate-500">
              Marketplace information
            </p>
          </div>

        </div>

        <button
          type="button"
          aria-label="Close marketplace details"
          onClick={onClose}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <DashboardIcon
            name="close"
            className="h-5 w-5"
          />
        </button>

      </div>

      <div className="space-y-6 p-5 sm:p-6">

        <div>
          <h3 className="break-words text-xl font-bold text-slate-900">
            {marketplace.name}
          </h3>

          <div className="mt-3 flex flex-wrap gap-2">

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Active
            </span>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              {marketplaceType}
            </span>

          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          {details.map((detail) => (
            <div
              key={detail.label}
              className="min-w-0 rounded-xl border border-slate-100 bg-slate-50 p-4"
            >
              <p className="text-xs font-medium text-slate-500">
                {detail.label}
              </p>

              <p className="mt-2 break-words text-sm font-semibold text-slate-900">
                {detail.value}
              </p>
            </div>
          ))}

        </div>

        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-900">
            Description
          </h4>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
              {marketplace.description?.trim() ||
                "No description available."}
            </p>
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-900">
            Marketplace ID
          </h4>

          <p className="break-all rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-600">
            {marketplace.id}
          </p>
        </div>

      </div>

      <div className="flex justify-end border-t border-slate-200 px-5 py-4 sm:px-6">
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
