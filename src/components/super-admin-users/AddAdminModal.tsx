"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { createAdmin } from "./api";

interface AddAdminModalProps {
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function AddAdminModal({
  onClose,
  onSuccess,
}: AddAdminModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

    if (loading) return;

    setError("");

    if (
      password.length < 8 ||
      !/[a-zA-Z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setError(
        "Password must contain at least 8 characters, including a letter and a number."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await createAdmin({
        email: email.trim().toLowerCase(),
        password,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      });

      setPassword("");
      setConfirmPassword("");

      onSuccess(response.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create admin account."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="add-admin-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/50"
    >
      <form onSubmit={handleSubmit}>

        <div className="border-b border-slate-200 px-6 py-4">
          <h2
            id="add-admin-title"
            className="text-lg font-bold text-slate-900"
          >
            Add New Admin
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Create a new administrator account
          </p>
        </div>

        <div className="space-y-4 p-6">

          <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-700">
            The new account will have the ADMIN role.
          </div>

          <fieldset disabled={loading} className="space-y-4">

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Email Address *
              </span>

              <input
                type="email"
                required
                value={email}
                autoComplete="off"
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="admin@example.com"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Phone Number (Optional)
              </span>

              <input
                type="tel"
                value={phone}
                onChange={(event) =>
                  setPhone(event.target.value)
                }
                placeholder="Enter phone number"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Password *
              </span>

              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter password"
                className={inputClass}
              />

              <span className="mt-1 block text-xs text-slate-400">
                Minimum 8 characters, including a letter and a number.
              </span>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Confirm Password *
              </span>

              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Confirm password"
                className={inputClass}
              />
            </label>

            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) =>
                  setShowPassword(event.target.checked)
                }
                className="accent-emerald-600"
              />
              Show password
            </label>

          </fieldset>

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
            disabled={loading}
            className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Admin"}
          </button>

        </div>

      </form>
    </dialog>
  );
}
