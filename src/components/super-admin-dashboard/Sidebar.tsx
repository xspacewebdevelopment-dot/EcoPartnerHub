"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SIDEBAR_NAV_ITEMS } from "./data";
import { DashboardIcon } from "./Icons";

const NAV_ROUTES: Record<string, string> = {
  Dashboard: "/super-admin/dashboard",
  "User Management": "/super-admin/users",
  "Provider Management": "/super-admin/providers",
  "Marketplace Management": "/super-admin/marketplaces",
  "Service Management": "/super-admin/services",
};

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-[245px] shrink-0 bg-white border-r border-slate-200 min-h-screen">
      <div className="sticky top-0 h-screen overflow-y-auto flex flex-col">

        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 px-5 py-6">
          <div className="w-10 h-10 shrink-0 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xl font-bold">E</div>

          <div>
            <h1 className="text-[18px] font-extrabold tracking-tight text-slate-900">
              EcoPartnerHub
            </h1>

            <p className="text-[11px] font-medium text-slate-500">
              Super Admin Panel
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Super Admin Navigation"
          className="flex-1 px-3 space-y-1"
        >
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const href = NAV_ROUTES[item.label];
            const active = Boolean(href && (
              pathname === href ||
              pathname.startsWith(href + "/")
            ));
            const className = `flex items-center justify-between gap-2 px-3 py-3 rounded-lg text-[12px] font-medium transition-colors ${
              active
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`;

            const children = (
              <>
              <div className="flex items-center gap-3 min-w-0">
                <DashboardIcon
                  name={item.icon}
                  className={`w-[18px] h-[18px] shrink-0 ${
                    active
                      ? "text-white"
                      : "text-slate-500"
                  }`}
                />

                <span className="leading-tight">
                  {item.label}
                </span>
              </div>

              {typeof item.badge === "number" && (
                <span className="bg-red-500 text-white text-[10px] font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
                  {item.badge}
                </span>
              )}

              {item.expandable && (
                <DashboardIcon
                  name="chevronDown"
                  className="w-3.5 h-3.5 shrink-0"
                />
              )}
              </>
            );

            return href ? (
              <Link
                key={item.label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={className}
              >
                {children}
              </Link>
            ) : (
              <div key={item.label} className={className}>
                {children}
              </div>
            );
          })}
        </nav>

        {/* System Status */}
        <div className="mx-4 mt-6 mb-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />

            <span className="text-xs font-semibold text-emerald-700">
              All Systems Operational
            </span>
          </div>

          <p className="mt-1 text-[10px] text-emerald-600">
            Platform running smoothly
          </p>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 px-5 py-4">
          <p className="text-[10px] text-slate-400">
            © EcoPartnerHub
          </p>

          <p className="text-[10px] text-slate-400 mt-1">
            Super Admin Panel · v1.0
          </p>
        </div>

      </div>
    </aside>
  );
}
