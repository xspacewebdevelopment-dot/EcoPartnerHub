import React from "react";
import type {
  MarketplaceId,
  PerformanceStat,
  ProjectSegment,
  ServiceIconId,
  SidebarIconId,
  SummaryStatCard,
} from "./data";

export function BrandBagIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg width={32} height={32} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect
        x="4"
        y="10"
        width="28"
        height="22"
        rx="5"
        stroke="#1660f4"
        strokeWidth="2.4"
        fill="#eff5ff"
      />
      <path
        d="M12.5 11V8.5C12.5 5.73858 14.7386 3.5 17.5 3.5H18.5C21.2614 3.5 23.5 5.73858 23.5 8.5V11"
        stroke="#1660f4"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M13 17C13 19.2091 15.2386 21 18 21C20.7614 21 23 19.2091 23 17"
        stroke="#1660f4"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SidebarIcon({
  icon,
  className = "w-[18px] h-[18px]",
}: {
  icon: SidebarIconId;
  className?: string;
}) {
  switch (icon) {
    case "dashboard":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6h-5v6H4a1 1 0 01-1-1v-9.5z" />
        </svg>
      );
    case "enquiries":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H8l-4 3V6z" />
          <path strokeLinecap="round" d="M8 9h8M8 12.5h5" />
        </svg>
      );
    case "services":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <rect x="3" y="4" width="18" height="14" rx="2.5" />
          <path strokeLinecap="round" d="M7 9h10M7 13h6" />
        </svg>
      );
    case "orders":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <rect x="3" y="7" width="18" height="13" rx="2.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 12h18" />
        </svg>
      );
    case "marketplace":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 9l1.5-5h13L20 9M4 9h16v10a2 2 0 01-2 2H6a2 2 0 01-2-2V9z" />
          <path strokeLinecap="round" d="M9 21v-6h6v6" />
        </svg>
      );
    case "profile":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <circle cx="12" cy="10.5" r="2.5" />
          <path strokeLinecap="round" d="M7.5 17a4.5 4.5 0 019 0" />
        </svg>
      );
    case "reviews":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.5l2.65 5.37 5.93.86-4.29 4.18 1.01 5.9L12 17.02l-5.3 2.79 1.01-5.9-4.29-4.18 5.93-.86L12 3.5z" />
        </svg>
      );
    case "billing":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path strokeLinecap="round" d="M3 10h18M7 15h4" />
        </svg>
      );
    case "analytics":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16M7 16v-4M12 16V7M17 16v-6" />
        </svg>
      );
    case "team":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <circle cx="9" cy="8.5" r="3" />
          <path strokeLinecap="round" d="M3.5 19a5.5 5.5 0 0111 0" />
          <circle cx="16.5" cy="9.5" r="2.2" />
          <path strokeLinecap="round" d="M16 14.5a4 4 0 014.5 4.5" />
        </svg>
      );
    case "settings":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33h.08a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82v.08a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" />
        </svg>
      );
  }
}

export function KpiCardIcon({
  icon,
  className = "w-5 h-5",
}: {
  icon: SummaryStatCard["icon"];
  className?: string;
}) {
  switch (icon) {
    case "users":
      return (
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <circle cx="9" cy="8.5" r="3" />
          <path strokeLinecap="round" d="M3.5 19a5.5 5.5 0 0111 0" />
          <circle cx="16.5" cy="9.5" r="2.2" />
          <path strokeLinecap="round" d="M16 14.5a4 4 0 014.5 4.5" />
        </svg>
      );
    case "briefcase":
      return (
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <rect x="3" y="7" width="18" height="13" rx="2.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 12h18" />
        </svg>
      );
    case "check":
      return (
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12.2l2.4 2.4 4.8-4.8" />
        </svg>
      );
    case "star":
      return (
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.5l2.65 5.37 5.93.86-4.29 4.18 1.01 5.9L12 17.02l-5.3 2.79 1.01-5.9-4.29-4.18 5.93-.86L12 3.5z" />
        </svg>
      );
  }
}

export function MarketplaceLogo({ marketplace }: { marketplace: MarketplaceId }) {
  switch (marketplace) {
    case "amazon":
      return (
        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0">
          <svg width={24} height={24} viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
            <text
              x="16"
              y="19"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="17"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
            >
              a
            </text>
            <path
              d="M7 22.5C12.2 26.2 19.8 26.2 24.5 22.5"
              stroke="#f59e0b"
              strokeWidth="2.1"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M22.5 21.8L25 22.4L24.1 24.8"
              stroke="#f59e0b"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </div>
      );
    case "flipkart":
      return (
        <div className="w-10 h-10 rounded-xl bg-[#ffe500] border border-amber-300/60 flex items-center justify-center shrink-0">
          <svg width={24} height={24} viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
            <path
              d="M17.5 8.5c-2.6 0-3.8 1.5-3.8 4.1v1.7h-2.2v3h2.2v6.7h3.4v-6.7h2.7l.5-3h-3.2v-1.4c0-.9.4-1.4 1.4-1.4h1.9V8.5h-2.9z"
              fill="#1d4ed8"
            />
          </svg>
        </div>
      );
    case "meesho":
      return (
        <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-200/70 flex items-center justify-center shrink-0">
          <span className="text-[9.5px] font-extrabold tracking-tight text-pink-600">
            meesho
          </span>
        </div>
      );
    case "myntra":
      return (
        <div className="w-10 h-10 rounded-xl bg-rose-50/70 border border-rose-200/70 flex items-center justify-center shrink-0">
          <svg width={24} height={24} viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
            <path
              d="M6 23L10.5 9L16 18L21.5 9L26 23"
              stroke="url(#myntraGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <defs>
              <linearGradient id="myntraGrad" x1="6" y1="9" x2="26" y2="23" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f43f5e" />
                <stop offset="0.5" stopColor="#ec4899" />
                <stop offset="1" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );
  }
}

export function ServiceItemIcon({ icon }: { icon: ServiceIconId }) {
  if (icon === "amazon") {
    return <MarketplaceLogo marketplace="amazon" />;
  }

  return (
    <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 shrink-0">
      {icon === "listing" && (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-[18px] h-[18px]" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 16l-5-5-6 6-2.5-2.5L3 19" />
        </svg>
      )}
      {icon === "photography" && (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-[18px] h-[18px]" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 8a2 2 0 012-2h2l1.5-2h5L16 6h2a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2V8z" />
          <circle cx="12" cy="12.5" r="3" />
        </svg>
      )}
      {icon === "aplus" && (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-[18px] h-[18px]" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3L3 8l9 5 9-5-9-5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12.5l9 5 9-5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l9 5 9-5" />
        </svg>
      )}
      {icon === "ppc" && (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-[18px] h-[18px]" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 11v2a1 1 0 001 1h2.5l6.5 4V6L7.5 10H5a1 1 0 00-1 1z" />
          <path strokeLinecap="round" d="M18 9.5a3.5 3.5 0 010 5M7.5 14l1 4.5" />
        </svg>
      )}
    </div>
  );
}

export function PerformanceStatIcon({ icon }: { icon: PerformanceStat["icon"] }) {
  const cls = "w-[18px] h-[18px] text-blue-600";
  switch (icon) {
    case "eye":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
          <circle cx="12" cy="12" r="2.75" />
        </svg>
      );
    case "click":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 4l13 6.5-5.5 2L10.5 18 5 4z" />
          <path strokeLinecap="round" d="M14 14l4 4" />
        </svg>
      );
    case "users":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls} aria-hidden="true">
          <circle cx="9" cy="8.5" r="3" />
          <path strokeLinecap="round" d="M3.5 19a5.5 5.5 0 0111 0" />
          <circle cx="16.5" cy="9.5" r="2.2" />
          <path strokeLinecap="round" d="M16 14.5a4 4 0 014.5 4.5" />
        </svg>
      );
    case "chart":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16M7 16v-4M12 16V7M17 16v-6" />
        </svg>
      );
  }
}

export function OrdersDonutChart({
  segments,
  total,
}: {
  segments: ProjectSegment[];
  total: number;
}) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const arcs = segments.reduce<
    Array<ProjectSegment & { sliceLength: number; dashOffset: number; endOffset: number }>
  >((acc, seg) => {
    const startOffset = acc.length > 0 ? acc[acc.length - 1].endOffset : 0;
    const sliceLength = (seg.count / total) * circumference;
    acc.push({
      ...seg,
      sliceLength,
      dashOffset: -startOffset,
      endOffset: startOffset + sliceLength,
    });
    return acc;
  }, []);

  return (
    <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
      <svg width={128} height={128} viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-label="Orders and projects breakdown chart">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="12"
        />
        {arcs.map((arc) => (
          <circle
            key={arc.label}
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={arc.strokeColor}
            strokeWidth="12"
            strokeDasharray={`${arc.sliceLength} ${circumference - arc.sliceLength}`}
            strokeDashoffset={arc.dashOffset}
            strokeLinecap="butt"
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-extrabold text-slate-900 leading-none">
          16
        </span>
        <span className="text-xs font-medium text-slate-500 mt-1">Active</span>
      </div>
    </div>
  );
}

export function PerformanceAreaChart() {
  return (
    <div className="w-full h-16 mt-2">
      <svg
        width={420}
        height={64}
        viewBox="0 0 420 72"
        preserveAspectRatio="none"
        className="w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="perfAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path
          d="M0 56 C40 52, 68 38, 108 40 C145 42, 175 26, 215 24 C252 22, 278 36, 315 32 C355 28, 388 18, 420 28 L420 72 L0 72 Z"
          fill="url(#perfAreaGradient)"
        />
        <path
          d="M0 56 C40 52, 68 38, 108 40 C145 42, 175 26, 215 24 C252 22, 278 36, 315 32 C355 28, 388 18, 420 28"
          fill="none"
          stroke="#60a5fa"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
