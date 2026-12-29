import type { ReactNode } from "react";
import { Sidebar } from "@/components/super-admin-dashboard/Sidebar";
import { Header } from "@/components/super-admin-dashboard/Header";
import { DashboardIcon } from "@/components/super-admin-dashboard/Icons";

export default function SuperAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-slate-100 text-slate-900 flex flex-col lg:flex-row">

      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0">
        <Sidebar />
      </div>

      <div className="flex-1 min-w-0 flex flex-col">

        {/* Mobile Navigation */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3">
          <details>
            <summary className="flex items-center justify-between cursor-pointer list-none">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  EcoPartnerHub
                </h2>

                <p className="text-[11px] text-slate-500">
                  Super Admin Panel
                </p>
              </div>

              <DashboardIcon
                name="menu"
                className="w-6 h-6 text-slate-600"
              />
            </summary>

            <div className="mt-3 overflow-x-auto">
              <Sidebar />
            </div>
          </details>
        </div>

        {/* Shared Header */}
        <Header />

        {/* Page Content */}
        <main className="w-full max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-7 py-6 space-y-5">
          {children}
        </main>

      </div>
    </div>
  );
}
