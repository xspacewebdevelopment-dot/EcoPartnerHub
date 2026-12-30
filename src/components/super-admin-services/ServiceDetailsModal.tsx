"use client";

import { useEffect, useRef } from "react";

import { DashboardIcon } from "../super-admin-dashboard/Icons";

import type { Service } from "./types";

interface ServiceDetailsModalProps {
  service: Service;
  onClose: () => void;
}

export function ServiceDetailsModal({
  service,
  onClose,
}: ServiceDetailsModalProps) {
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

  const details = [
    {
      label: "Service Name",
      value: service.name,
    },
    {
      label: "Category",
      value: service.category.name,
    },
    {
      label: "Display Order",
      value: service.displayOrder,
    },
    {
      label: "Status",
      value: "Active",
    },
    {
      label: "Slug",
      value: service.slug,
    },
    {
      label: "Category Slug",
      value: service.category.slug,
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="service-details-title"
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
              name="services"
              className="h-6 w-6 text-emerald-600"
            />

          </div>

          <div>
            <h2
              id="service-details-title"
              className="text-lg font-bold text-slate-900"
            >
              Service Details
            </h2>

            <p className="text-xs text-slate-500">
              Service catalog information
            </p>
          </div>

        </div>

        <button
          type="button"
          aria-label="Close service details"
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
            {service.name}
          </h3>

          <div className="mt-3 flex flex-wrap gap-2">

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Active
            </span>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              {service.category.name}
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
            Short Description
          </h4>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">

            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
              {service.shortDescription?.trim() ||
                "No short description available."}
            </p>

          </div>

        </div>

        <div>

          <h4 className="mb-2 text-sm font-semibold text-slate-900">
            Full Description
          </h4>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">

            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
              {service.description?.trim() ||
                "No description available."}
            </p>

          </div>

        </div>

        <div>

          <h4 className="mb-2 text-sm font-semibold text-slate-900">
            Service Icon URL
          </h4>

          <p className="break-all rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            {service.iconUrl?.trim() || "Not configured"}
          </p>

        </div>

        <div>

          <h4 className="mb-2 text-sm font-semibold text-slate-900">
            Service ID
          </h4>

          <p className="break-all rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-600">
            {service.id}
          </p>

        </div>

        <div>

          <h4 className="mb-2 text-sm font-semibold text-slate-900">
            Category ID
          </h4>

          <p className="break-all rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-600">
            {service.category.id}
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
