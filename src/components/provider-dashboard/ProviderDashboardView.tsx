import React from "react";
import {
  MY_SERVICES,
  NEW_ENQUIRIES,
  PERFORMANCE_STATS,
  PROJECT_BREAKDOWN,
  PROVIDER_PROFILE_OVERVIEW,
  RECENT_ORDERS,
  RECENT_QUOTATIONS,
  SIDEBAR_NAV_ITEMS,
  SUMMARY_CARDS,
  TOTAL_PROJECTS_COUNT,
  type EnquiryItem,
  type ProjectOrderItem,
  type QuotationItem,
  type SummaryStatCard,
} from "./data";
import {
  BrandBagIcon,
  KpiCardIcon,
  MarketplaceLogo,
  OrdersDonutChart,
  PerformanceAreaChart,
  PerformanceStatIcon,
  ServiceItemIcon,
  SidebarIcon,
} from "./Icons";

const KPI_TONE_STYLES: Record<
  SummaryStatCard["tone"],
  { card: string; iconBox: string }
> = {
  blue: {
    card: "bg-[#f3f8ff] border-blue-100/90",
    iconBox: "bg-[#e3eeff] text-[#2563eb]",
  },
  green: {
    card: "bg-[#f2fbf7] border-emerald-100/90",
    iconBox: "bg-[#dcf5e9] text-[#15803d]",
  },
  amber: {
    card: "bg-[#fefbf2] border-amber-100/90",
    iconBox: "bg-[#fdf0cc] text-[#b45309]",
  },
  violet: {
    card: "bg-[#f7f4fe] border-violet-100/90",
    iconBox: "bg-[#eae1fd] text-[#6d28d9]",
  },
};

const ENQUIRY_STATUS_STYLES: Record<EnquiryItem["status"], string> = {
  New: "bg-[#edf4ff] text-[#2563eb]",
  "In Review": "bg-[#f3efff] text-[#7c3aed]",
  Interested: "bg-[#e7f8ef] text-[#15803d]",
};

const QUOTATION_STATUS_STYLES: Record<QuotationItem["status"], string> = {
  Sent: "bg-[#edf4ff] text-[#2563eb]",
  Accepted: "bg-[#e7f8ef] text-[#15803d]",
  Draft: "bg-slate-100 text-slate-600",
};

const ORDER_STATUS_STYLES: Record<ProjectOrderItem["status"], string> = {
  "In Progress": "bg-[#edf4ff] text-[#2563eb]",
  "Milestone Delivered": "bg-[#f3efff] text-[#7c3aed]",
  Completed: "bg-[#e7f8ef] text-[#15803d]",
};

function SidebarContent() {
  return (
    <div className="flex flex-col h-full justify-between py-5 px-3.5">
      <div>
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-2 pb-5">
          <BrandBagIcon className="w-9 h-9 shrink-0" />
          <div className="leading-tight">
            <div className="text-[17px] font-extrabold text-slate-900 tracking-tight">
              EcoPartnerHub
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              Service Provider Panel
            </div>
          </div>
        </div>

        {/* Navigation Links (Visual Only) */}
        <nav aria-label="Service Provider Navigation" className="space-y-1">
          {SIDEBAR_NAV_ITEMS.map((item) => (
            <div
              key={item.label}
              aria-current={item.active ? "page" : undefined}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium select-none ${
                item.active
                  ? "bg-[#1660f4] text-white font-semibold shadow-sm"
                  : "text-slate-700"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <SidebarIcon
                  icon={item.icon}
                  className={`w-[18px] h-[18px] shrink-0 ${
                    item.active ? "text-white" : "text-slate-500"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>

              {typeof item.badge === "number" && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-bold leading-none">
                  {item.badge}
                </span>
              )}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Promotional Card */}
      <div className="mt-6 rounded-2xl bg-gradient-to-br from-[#eff5ff] to-[#e4edff] border border-blue-100/90 p-4">
        <div className="text-slate-700 mb-2">
          <svg
            width={24}
            height={24}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="w-6 h-6"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"
            />
          </svg>
        </div>
        <h2 className="text-[15px] font-extrabold text-slate-900 leading-snug">
          Grow Your Visibility
        </h2>
        <p className="text-[11.5px] text-slate-600 leading-relaxed mt-1">
          Upgrade your plan to get more leads and higher ranking.
        </p>
        <button
          type="button"
          className="mt-3.5 w-full py-2.5 px-3 rounded-xl bg-[#1660f4] text-white text-xs font-semibold shadow-sm text-center cursor-default"
        >
          Upgrade Plan &rarr;
        </button>
      </div>
    </div>
  );
}

export function ProviderDashboardView() {
  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200/80">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent />
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-7 py-3">
          <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-3">
            {/* Mobile Brand + Pure-HTML Navigation Drawer */}
            <div className="flex items-center justify-between w-full lg:w-auto gap-3">
              <div className="flex items-center gap-2.5 lg:hidden">
                <BrandBagIcon className="w-8 h-8 shrink-0" />
                <div className="leading-tight">
                  <div className="text-sm font-extrabold text-slate-900">
                    EcoPartnerHub
                  </div>
                  <div className="text-[10.5px] text-slate-500">
                    Service Provider Panel
                  </div>
                </div>
              </div>

              {/* Search Input (Visual Only) */}
              <div className="hidden sm:flex items-center gap-2.5 bg-[#f4f6fa] border border-slate-200/70 rounded-xl px-3.5 py-2 w-full sm:w-80 md:w-96">
                <svg
                  width={16}
                  height={16}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-4 h-4 text-slate-500 shrink-0"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  type="text"
                  readOnly
                  aria-label="Search enquiries, services, or customers"
                  placeholder="Search enquiries, services, or customers..."
                  className="bg-transparent text-xs text-slate-700 placeholder:text-slate-400 w-full outline-none cursor-default"
                />
              </div>

              {/* Compact Mobile Menu Toggle (No JS) */}
              <details className="lg:hidden relative">
                <summary className="list-none cursor-pointer px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 select-none">
                  Menu
                </summary>
                <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-lg z-40 max-h-[80vh] overflow-y-auto">
                  <SidebarContent />
                </div>
              </details>
            </div>

            {/* Mobile Search Row */}
            <div className="flex sm:hidden items-center gap-2.5 bg-[#f4f6fa] border border-slate-200/70 rounded-xl px-3.5 py-2 w-full">
              <svg
                width={16}
                height={16}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-4 h-4 text-slate-500 shrink-0"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="text"
                readOnly
                aria-label="Search enquiries, services, or customers"
                placeholder="Search enquiries, services, or customers..."
                className="bg-transparent text-xs text-slate-700 placeholder:text-slate-400 w-full outline-none cursor-default"
              />
            </div>

            {/* Right Utility & Profile Cluster */}
            <div className="flex items-center gap-3 sm:gap-4 ml-auto">
              {/* Notification Bell */}
              <div
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-slate-600"
              >
                <svg
                  width={20}
                  height={20}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2a2 2 0 01-.6 1.4L4 17h5m6 0a3 3 0 11-6 0"
                  />
                </svg>
                <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </div>

              {/* Help Icon */}
              <div
                aria-label="Help"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600"
              >
                <svg
                  width={20}
                  height={20}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.5 9.5a2.5 2.5 0 014.9.7c0 1.6-2.4 2-2.4 3.3M12 17h.01"
                  />
                </svg>
              </div>

              <div className="h-7 w-px bg-slate-200 hidden sm:block" />

              {/* Provider Profile Trigger (Visual Only) */}
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#1660f4] text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                  GT
                </div>
                <div className="leading-tight hidden sm:block">
                  <div className="text-[13px] font-bold text-slate-900">
                    GrowTech Media
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                    <span>Verified Provider</span>
                    <svg
                      width={12}
                      height={12}
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      className="w-3 h-3"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.5 8.5l3 3 6-6"
                      />
                    </svg>
                  </div>
                </div>
                <svg
                  width={16}
                  height={16}
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="w-4 h-4 text-slate-500"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 8l4 4 4-4"
                  />
                </svg>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1400px] w-full mx-auto space-y-5">
          {/* Welcome Header */}
          <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight">
                Welcome, GrowTech Media 👋
              </h1>
              <p className="text-xs sm:text-[13px] text-slate-600 mt-1">
                Manage your services, leads and projects, and grow your ecommerce
                business on EcomPartnerHub.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 text-slate-800 text-xs font-semibold shadow-2xs cursor-default"
              >
                <svg
                  width={16}
                  height={16}
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="w-4 h-4 text-slate-600"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11 4h5v5M16 4l-6.5 6.5M14 11.5V15a1.5 1.5 0 01-1.5 1.5h-7A1.5 1.5 0 014 15V7.5A1.5 1.5 0 015.5 6H9"
                  />
                </svg>
                <span>View Public Profile</span>
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1660f4] text-white text-xs font-semibold shadow-sm cursor-default"
              >
                <span className="text-sm leading-none">+</span>
                <span>Add New Service</span>
              </button>
            </div>
          </section>

          {/* 4 Summary KPI Cards */}
          <section
            aria-label="Key summary metrics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          >
            {SUMMARY_CARDS.map((card) => {
              const tone = KPI_TONE_STYLES[card.tone];
              return (
                <div
                  key={card.id}
                  className={`rounded-2xl border p-4 shadow-2xs flex items-center gap-3.5 ${tone.card}`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tone.iconBox}`}
                  >
                    <KpiCardIcon icon={card.icon} className="w-5 h-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-2xl font-extrabold text-slate-900 leading-none">
                        {card.value}
                      </span>
                      {card.growth && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100/90 text-emerald-700 text-[11px] font-bold">
                          &uarr; {card.growth}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-medium text-slate-600 mt-1.5">
                      {card.label}
                    </div>
                    {card.sublabel && (
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {card.sublabel}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </section>

          {/* Middle Section: New Enquiries (Left) & My Services (Right) */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* New Enquiries */}
            <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[17px] font-bold text-slate-900">
                  New Enquiries (12)
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1660f4]">
                  <span>View All</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {NEW_ENQUIRIES.map((enquiry) => (
                  <div
                    key={enquiry.id}
                    className="py-3 first:pt-2 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <MarketplaceLogo marketplace={enquiry.marketplace} />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-bold text-slate-900 truncate">
                          {enquiry.title}
                        </div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">
                          {enquiry.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                      <span className="text-xs text-slate-500 hidden sm:inline">
                        {enquiry.timeAgo}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold min-w-[76px] text-center ${
                          ENQUIRY_STATUS_STYLES[enquiry.status]
                        }`}
                      >
                        {enquiry.status}
                      </span>
                      <svg
                        width={16}
                        height={16}
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="w-4 h-4 text-slate-400"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M7.5 5l5 5-5 5"
                        />
                      </svg>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* My Services */}
            <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[17px] font-bold text-slate-900">
                  My Services (6)
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1660f4]">
                  <span>View All</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {MY_SERVICES.map((service) => (
                  <div
                    key={service.id}
                    className="py-3 first:pt-2 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <ServiceItemIcon icon={service.icon} />
                      <span className="text-[13.5px] font-semibold text-slate-800 truncate">
                        {service.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e7f8ef] text-[#15803d] text-[11px] font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>{service.status}</span>
                      </span>

                      <span
                        className="text-slate-400 flex items-center justify-center w-5 h-5"
                        aria-hidden="true"
                      >
                        {service.menuStyle === "vertical" ? (
                          <svg
                            width={16}
                            height={16}
                            viewBox="0 0 16 16"
                            fill="currentColor"
                            className="w-4 h-4"
                          >
                            <circle cx="8" cy="3.5" r="1.2" />
                            <circle cx="8" cy="8" r="1.2" />
                            <circle cx="8" cy="12.5" r="1.2" />
                          </svg>
                        ) : (
                          <svg
                            width={16}
                            height={16}
                            viewBox="0 0 16 16"
                            fill="currentColor"
                            className="w-4 h-4"
                          >
                            <circle cx="3.5" cy="8" r="1.2" />
                            <circle cx="8" cy="8" r="1.2" />
                            <circle cx="12.5" cy="8" r="1.2" />
                          </svg>
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Bottom 3 Sections */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* 1. Orders & Projects */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h2 className="text-[17px] font-bold text-slate-900">
                  Orders &amp; Projects
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1660f4]">
                  <span>View All</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row lg:flex-row items-center gap-5">
                <OrdersDonutChart
                  segments={PROJECT_BREAKDOWN}
                  total={TOTAL_PROJECTS_COUNT}
                />

                <div className="flex-1 w-full space-y-2.5 text-xs">
                  {PROJECT_BREAKDOWN.map((seg) => (
                    <div
                      key={seg.label}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="flex items-center gap-2 text-slate-700 font-medium">
                        <span
                          className={`w-2 h-2 rounded-full ${seg.dotColorClass}`}
                        />
                        <span>{seg.label}</span>
                      </span>
                      <span className="font-bold text-slate-900">
                        {seg.count}
                      </span>
                    </div>
                  ))}

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-slate-700 font-semibold">
                      <span className="w-2 h-2 rounded-full bg-slate-300" />
                      <span>Total Projects</span>
                    </span>
                    <span className="font-extrabold text-slate-900">
                      {TOTAL_PROJECTS_COUNT}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Performance (Last 30 Days) */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs pt-5 px-5 pb-0 flex flex-col justify-between overflow-hidden">
              <div>
                <h2 className="text-[17px] font-bold text-slate-900">
                  Performance{" "}
                  <span className="text-xs font-normal text-slate-500 ml-1">
                    (Last 30 Days)
                  </span>
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                  {PERFORMANCE_STATS.map((stat) => (
                    <div key={stat.label} className="space-y-1">
                      <PerformanceStatIcon icon={stat.icon} />
                      <div className="text-lg font-extrabold text-slate-900 leading-tight pt-0.5">
                        {stat.value}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {stat.label}
                      </div>
                      <div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#e7f8ef] text-[#15803d] text-[10.5px] font-bold">
                          &uarr; {stat.growth}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="-mx-5">
                <PerformanceAreaChart />
              </div>
            </div>

            {/* 3. Account, Profile & Plan Overview */}
            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between">
              <div>
                <h2 className="text-[17px] font-bold text-slate-900">
                  Account &amp; Plan
                </h2>

                <div className="mt-4 rounded-xl bg-[#fefcf5] border border-amber-100/90 p-3.5 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#fdf0cc] text-amber-500 flex items-center justify-center shrink-0">
                    <svg
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-5 h-5"
                      aria-hidden="true"
                    >
                      <path d="M3.5 18h17v2h-17v-2zm0-2l1.8-8.2 4.7 3.7L12 5l2 6.5 4.7-3.7L20.5 16h-17z" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        Pro Plan
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#e7f8ef] text-[#15803d] text-[10.5px] font-bold">
                        Active
                      </span>
                    </div>
                    <div className="text-[11.5px] text-slate-500 mt-1">
                      Valid till 30 Nov 2026
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-[11.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Profile</span>
                    <span className="font-semibold text-slate-800 truncate">
                      {PROVIDER_PROFILE_OVERVIEW.businessName} (
                      {PROVIDER_PROFILE_OVERVIEW.entityType})
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Verification</span>
                    <span className="font-semibold text-emerald-700">
                      {PROVIDER_PROFILE_OVERVIEW.verificationBadge}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Regions</span>
                    <span className="font-medium text-slate-700 truncate">
                      {PROVIDER_PROFILE_OVERVIEW.locations}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mt-4 w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-semibold shadow-2xs text-center cursor-default"
              >
                Manage Plan &rarr;
              </button>
            </div>
          </section>

          {/* Recent Quotations & Recent Projects / Orders */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Recent Quotations */}
            <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[17px] font-bold text-slate-900">
                  Recent Quotations (4)
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1660f4]">
                  <span>View All</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {RECENT_QUOTATIONS.map((quote) => (
                  <div
                    key={quote.id}
                    className="py-3 first:pt-2 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                          {quote.quotationNumber}
                        </span>
                        <span className="text-[13.5px] font-bold text-slate-900 truncate">
                          {quote.title}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-1">
                        {quote.client} &bull; {quote.meta}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[13px] font-bold text-slate-900">
                        {quote.amount}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold min-w-[76px] text-center ${
                          QUOTATION_STATUS_STYLES[quote.status]
                        }`}
                      >
                        {quote.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Projects & Orders */}
            <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[17px] font-bold text-slate-900">
                  Recent Projects &amp; Orders (3)
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1660f4]">
                  <span>View All</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {RECENT_ORDERS.map((order) => (
                  <div
                    key={order.id}
                    className="py-3 first:pt-2 last:pb-1 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                            {order.orderNumber}
                          </span>
                          <span className="text-[13.5px] font-bold text-slate-900 truncate">
                            {order.title}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 truncate mt-1">
                          {order.client} &bull; {order.dueLabel}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[13px] font-bold text-slate-900">
                          {order.amount}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            ORDER_STATUS_STYLES[order.status]
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            order.progress === 100
                              ? "bg-emerald-500"
                              : "bg-[#1660f4]"
                          }`}
                          style={{ width: `${order.progress}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 w-9 text-right">
                        {order.progress}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
