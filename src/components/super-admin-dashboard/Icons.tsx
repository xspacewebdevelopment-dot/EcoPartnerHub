import type { ReactNode } from "react";

const ICONS: Record<string, ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="7" r="3" />
      <path d="M2 21v-3a7 7 0 0 1 14 0v3M17 4a3 3 0 0 1 0 6M22 21v-3a6 6 0 0 0-4-5" />
    </>
  ),
  providers: (
    <>
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M8 7V4h8v3M3 13h18M10 13v3h4v-3" />
    </>
  ),
  marketplace: (
    <>
      <path d="M3 9l2-6h14l2 6M3 9h18v3a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 15v6h14v-6M10 21v-5h4v5" />
    </>
  ),
  services: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 9h10M7 13h10M7 17h6" />
    </>
  ),
  enquiries: (
    <>
      <path d="M21 11a8 8 0 0 1-8 8H8l-5 3v-6a8 8 0 0 1 8-13h2a8 8 0 0 1 8 8z" />
      <path d="M7 9h10M7 13h7" />
    </>
  ),
  quotations: (
    <>
      <path d="M5 3h10l4 4v14H5zM15 3v5h4M8 12h8M8 16h6" />
    </>
  ),
  orders: (
    <>
      <rect x="4" y="6" width="16" height="15" rx="2" />
      <path d="M9 7V3h6v4M8 13h8M8 17h5" />
    </>
  ),
  payments: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20M6 15h4M14 15h4" />
    </>
  ),
  verification: (
    <>
      <path d="M12 2l9 4v6c0 5-9 10-9 10S3 17 3 12V6z" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  complaints: (
    <>
      <path d="M10 4a2.3 2.3 0 0 1 4 0l8 14a2 2 0 0 1-2 3H4a2 2 0 0 1-2-3z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
  analytics: (
    <>
      <path d="M3 3v18h18M7 17v-5M12 17V7M17 17V4" />
    </>
  ),
  notifications: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z" />
    </>
  ),
  logs: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 7h6M9 11h6M9 15h6M9 18h4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  arrowUp: <path d="M12 20V4m-6 6 6-6 6 6" />,
  arrowRight: <path d="M4 12h16m-6-6 6 6-6 6" />,
  trendingUp: (
    <path d="m3 17 6-6 4 4 8-10m-6 0h6v6" />
  ),
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4M17 3v4M3 10h18" />
    </>
  ),
  activity: <path d="M2 12h5l3-8 4 16 3-8h5" />,
  database: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  logout: (
    <>
      <path d="M10 3H4v18h6M9 12h12m-5-5 5 5-5 5" />
    </>
  ),
  revenue: (
    <>
      <path d="M6 4h12M6 8h12M8 4c8 0 8 10 0 10H6l10 8" />
    </>
  ),
};

export function DashboardIcon({
  name,
  className = "w-5 h-5",
}: {
  name: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICONS[name] ?? ICONS.dashboard}
    </svg>
  );
}
