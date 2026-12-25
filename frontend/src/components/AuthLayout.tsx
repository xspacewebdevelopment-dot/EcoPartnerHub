import React from 'react';
import { BarChart3, IndianRupee, ShieldCheck, ShoppingBag, Users, Zap } from 'lucide-react';

export interface FeatureItem {
  icon: 'shield' | 'zap' | 'rupee' | 'users' | 'chart';
  title: string;
  subtitle: string;
}

interface AuthLayoutProps {
  heroBadge?: string;
  heroTitle: string;
  heroSubtitle: string;
  features: FeatureItem[];
  children: React.ReactNode;
}

const MARKETPLACE_BADGES = [
  { name: 'Amazon', label: 'a', bg: 'bg-white', text: 'text-slate-900', accent: 'border-b-2 border-amber-500' },
  { name: 'Flipkart', label: 'f', bg: 'bg-[#F7D02C]', text: 'text-[#1E63B5]', accent: '' },
  { name: 'Meesho', label: 'm', bg: 'bg-[#570A43]', text: 'text-[#F43397]', accent: '' },
  { name: 'Myntra', label: 'M', bg: 'bg-white', text: 'text-[#FF3F6C]', accent: '' },
  { name: 'Zepto', label: 'zepto', bg: 'bg-[#3C006B]', text: 'text-white text-[10px]', accent: '' },
  { name: 'Blinkit', label: 'blinkit', bg: 'bg-[#F8CB46]', text: 'text-slate-900 text-[10px]', accent: '' },
];

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  heroBadge,
  heroTitle,
  heroSubtitle,
  features,
  children,
}) => {
  const renderIcon = (icon: FeatureItem['icon']) => {
    switch (icon) {
      case 'shield':
        return <ShieldCheck className="h-5 w-5 text-emerald-100" />;
      case 'zap':
        return <Zap className="h-5 w-5 text-emerald-100" />;
      case 'rupee':
        return <IndianRupee className="h-5 w-5 text-emerald-100" />;
      case 'users':
        return <Users className="h-5 w-5 text-emerald-100" />;
      case 'chart':
        return <BarChart3 className="h-5 w-5 text-emerald-100" />;
    }
  };

  return (
    <div className="min-h-screen w-full bg-white p-3 sm:p-5 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] w-full grid-cols-1 gap-6 sm:min-h-[calc(100vh-40px)] lg:min-h-[calc(100vh-48px)] lg:grid-cols-12 lg:gap-10">
        {/* Left Deep Forest Green Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] bg-gradient-to-br from-[#06522E] via-[#054426] to-[#032D19] p-7 text-white lg:col-span-5 lg:p-10">
          {/* Subtle decorative wave */}
          <svg
            className="pointer-events-none absolute -bottom-10 -left-10 h-64 w-[130%] opacity-20"
            viewBox="0 0 400 180"
            fill="none"
          >
            <path
              d="M0 120C90 60 180 150 280 90C340 55 380 80 400 70V180H0V120Z"
              fill="#10B981"
            />
          </svg>

          <div className="relative z-10">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-white/10">
                <ShoppingBag className="h-5 w-5 text-white" />
              </div>
              <span className="font-heading text-lg font-bold tracking-tight text-white">
                EcomPartnerHub
              </span>
            </div>

            {heroBadge && (
              <div className="mt-7 inline-flex items-center rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium text-emerald-50 ring-1 ring-white/15">
                {heroBadge}
              </div>
            )}

            {/* Hero */}
            <h1
              className={`font-heading ${
                heroBadge ? 'mt-4' : 'mt-10'
              } text-[30px] leading-[1.18] font-bold tracking-tight text-white sm:text-[36px]`}
            >
              {heroTitle}
            </h1>
            <p className="mt-3.5 max-w-md text-sm leading-relaxed text-emerald-100/85">
              {heroSubtitle}
            </p>

            {/* Feature List */}
            <div className="mt-9 space-y-5">
              {features.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                    {renderIcon(feat.icon)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{feat.title}</div>
                    <div className="mt-0.5 text-xs leading-snug text-emerald-100/75">
                      {feat.subtitle}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Marketplace Icons Row */}
          <div className="relative z-10 mt-10 pt-4">
            <div className="grid grid-cols-6 gap-2.5">
              {MARKETPLACE_BADGES.map((badge) => (
                <div key={badge.name} className="flex flex-col items-center">
                  <div
                    title={badge.name}
                    className={`flex h-12 w-full items-center justify-center rounded-xl font-heading font-extrabold shadow-md ${badge.bg} ${badge.text} ${badge.accent}`}
                  >
                    {badge.label}
                  </div>
                  <div className="mt-1 h-1.5 w-3/4 rounded-full bg-white/10 blur-[2px]" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Full-White Form Panel */}
        <div className="flex flex-col justify-center bg-white px-4 py-6 sm:px-10 lg:col-span-7 lg:px-14">
          {children}
        </div>
      </div>
    </div>
  );
};
