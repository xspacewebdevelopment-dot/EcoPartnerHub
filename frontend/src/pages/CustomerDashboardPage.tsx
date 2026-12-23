import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Bookmark,
  Briefcase,
  Camera,
  CheckCircle2,
  ChevronDown,
  FileText,
  FolderKanban,
  Heart,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Layers,
  LogOut,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  Rocket,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'find-services', label: 'Find Services', icon: Search },
  { id: 'enquiries', label: 'My Enquiries', icon: FileText },
  { id: 'projects', label: 'My Projects', icon: FolderKanban },
  { id: 'saved', label: 'Saved Providers', icon: Heart },
  { id: 'orders', label: 'Orders & Services', icon: Briefcase },
  { id: 'messages', label: 'Messages', icon: MessageSquare, badge: 3 },
  { id: 'reviews', label: 'Reviews & Ratings', icon: Star },
  { id: 'account', label: 'My Account', icon: User },
];

const SERVICE_CATEGORIES = [
  { title: 'Marketplace Account Management', icon: 'amazon', active: true },
  { title: 'Product Listing & Cataloging', icon: ImageIcon },
  { title: 'Product Photography', icon: Camera },
  { title: 'A+ Content & Brand Store', icon: Layers },
  { title: 'Performance Marketing (PPC)', icon: Megaphone },
  { title: 'SEO & Ranking', icon: BarChart3 },
  { title: 'Account Health & Support', icon: ShieldCheck },
  { title: 'Packaging & Branding', icon: Package },
];

const RECENT_ENQUIRIES = [
  {
    id: 'ENQ-1045',
    service: 'Account Management',
    platform: 'amazon',
    status: 'In Review',
    statusClass: 'bg-[#EAF6EE] text-[#06522E]',
    date: '05 Nov 2026',
  },
  {
    id: 'ENQ-1044',
    service: 'Product Listing (50 SKUs)',
    platform: 'Flipkart',
    status: 'Quoted',
    statusClass: 'bg-purple-50 text-purple-700',
    date: '04 Nov 2026',
  },
  {
    id: 'ENQ-1043',
    service: 'A+ Content (Brand Store)',
    platform: 'amazon',
    status: 'In Progress',
    statusClass: 'bg-amber-50 text-amber-700',
    date: '03 Nov 2026',
  },
  {
    id: 'ENQ-1042',
    service: 'Product Photography',
    platform: 'Myntra',
    status: 'Completed',
    statusClass: 'bg-emerald-100 text-emerald-800',
    date: '01 Nov 2026',
  },
];

const RECOMMENDED_PROVIDERS = [
  {
    initials: 'GT',
    avatarBg: 'bg-[#EAF6EE] text-[#06522E]',
    name: 'GrowTech Media',
    rating: '4.8',
    reviews: '320',
    tags: ['Amazon', 'Flipkart', '+2'],
  },
  {
    initials: 'SB',
    avatarBg: 'bg-purple-100 text-purple-700',
    name: 'SellerBoost Agency',
    rating: '4.7',
    reviews: '268',
    tags: ['Listing', 'A+ Content', '+1'],
  },
  {
    initials: 'ES',
    avatarBg: 'bg-amber-100 text-amber-700',
    name: 'EcomPro Solutions',
    rating: '4.9',
    reviews: '410',
    tags: ['PPC', 'SEO', '+2'],
  },
  {
    initials: 'DS',
    avatarBg: 'bg-emerald-100 text-emerald-700',
    name: 'Digital Shelf Services',
    rating: '4.8',
    reviews: '305',
    tags: ['Cataloging', 'Branding', '+1'],
  },
];

export const CustomerDashboardPage: React.FC = () => {
  const { currentUser, logout, navigate } = useApp();
  const [activeNav, setActiveNav] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName = currentUser?.full_name || 'Dhrub K. Karmkar';
  const firstName = displayName.split(' ')[0];
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-[#F7F9FB] text-slate-900">
      {/* Left Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white px-4 py-5 lg:flex">
        <div>
          {/* Brand */}
          <div className="flex items-center gap-2.5 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF6EE] text-[#06522E]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <div className="font-heading text-sm font-bold text-slate-900">
                EcomPartnerHub
              </div>
              <div className="text-[11px] font-medium text-slate-500">Customer Panel</div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="mt-6 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-[#06522E] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Promo Card */}
        <div className="mt-6 rounded-2xl bg-[#EAF6EE] p-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#06522E] shadow-xs">
            <Rocket className="h-4 w-4" />
          </div>
          <div className="mt-3 text-xs font-bold text-slate-900">
            Need a Custom Service?
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            Post your requirement and get quotes from verified providers.
          </p>
          <button
            type="button"
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#06522E] py-2 text-xs font-semibold text-white transition hover:bg-[#054426]"
          >
            Post a Requirement <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Search & Profile Header */}
        <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-5 sm:px-8">
          <div className="relative max-w-md flex-1">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search for services, providers, or marketplace (e.g. Amazon, Flipkart, SEO)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-4 pl-10 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#06522E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
            </button>
            <button
              type="button"
              onClick={() => navigate('operations-review')}
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              title="Operations Portal"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-slate-100"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#06522E] text-xs font-bold text-white">
                  {initials}
                </div>
                <span className="hidden text-xs font-semibold text-slate-800 sm:inline">
                  {displayName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="mx-auto w-full max-w-[1240px] flex-1 space-y-6 p-5 sm:p-7">
          {/* Welcome Row */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-heading text-2xl font-bold text-slate-900">
                Welcome, {firstName}! 👋
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Find, hire and manage ecommerce services from verified experts.
              </p>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#06522E] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#054426]"
            >
              <Plus className="h-4 w-4" /> Post a Requirement
            </button>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF6EE] text-[#06522E]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <div className="font-heading text-xl font-bold text-slate-900">12</div>
                <div className="text-xs text-slate-500">Total Enquiries</div>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <div className="font-heading text-xl font-bold text-slate-900">4</div>
                <div className="text-xs text-slate-500">Active Services</div>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Star className="h-5 w-5" />
              </div>
              <div>
                <div className="font-heading text-xl font-bold text-slate-900">3</div>
                <div className="text-xs text-slate-500">Saved Providers</div>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <div className="font-heading text-xl font-bold text-slate-900">2</div>
                <div className="text-xs text-slate-500">Completed Services</div>
              </div>
            </div>
          </div>

          {/* Browse Services */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-slate-900">
                Browse Services
              </h2>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#06522E] hover:underline"
              >
                View All Services <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {SERVICE_CATEGORIES.map((cat) => {
                const Icon = cat.icon === 'amazon' ? null : cat.icon;
                return (
                  <button
                    key={cat.title}
                    type="button"
                    className={`flex flex-col items-center justify-center rounded-2xl border p-3.5 text-center transition ${
                      cat.active
                        ? 'border-[#06522E] bg-[#F1F9F4] ring-1 ring-[#06522E]/20'
                        : 'border-slate-200/80 bg-white hover:border-[#06522E]/40'
                    }`}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-800 shadow-2xs">
                      {cat.icon === 'amazon' ? (
                        <span className="font-heading text-lg font-extrabold text-slate-900">
                          a
                        </span>
                      ) : (
                        Icon && <Icon className="h-5 w-5 text-slate-700" />
                      )}
                    </div>
                    <span className="mt-2.5 text-[11px] leading-tight font-semibold text-slate-800">
                      {cat.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Recent Enquiries + Ongoing Services */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Recent Enquiries */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-heading text-base font-bold text-slate-900">
                  Recent Enquiries
                </h2>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#06522E] hover:underline"
                >
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                    <tr>
                      <th className="pb-2.5">#</th>
                      <th className="pb-2.5">Service</th>
                      <th className="pb-2.5">Platform</th>
                      <th className="pb-2.5">Status</th>
                      <th className="pb-2.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {RECENT_ENQUIRIES.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70">
                        <td className="py-3 font-medium text-slate-700">{row.id}</td>
                        <td className="py-3 font-medium text-slate-900">{row.service}</td>
                        <td className="py-3 font-bold text-slate-700">{row.platform}</td>
                        <td className="py-3">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${row.statusClass}`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="py-3 whitespace-nowrap text-slate-500">{row.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Ongoing Services */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-heading text-base font-bold text-slate-900">
                  Ongoing Services (4)
                </h2>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#06522E] hover:underline"
                >
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-3.5">
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white font-heading text-lg font-extrabold text-slate-900 shadow-2xs">
                      a
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Amazon Account Management
                      </div>
                      <div className="text-[11px] text-slate-500">By GrowTech Media</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full w-[75%] rounded-full bg-[#06522E]" />
                    </div>
                    <span className="text-xs font-semibold text-slate-700">75%</span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white font-heading text-lg font-extrabold text-[#FF3F6C] shadow-2xs">
                      M
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Product Listing &amp; Optimization
                      </div>
                      <div className="text-[11px] text-slate-500">By SellerBoost Agency</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full w-[40%] rounded-full bg-[#06522E]" />
                    </div>
                    <span className="text-xs font-semibold text-slate-700">40%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recommended Providers */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-slate-900">
                Recommended Providers for You
              </h2>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#06522E] hover:underline"
              >
                View All Providers <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {RECOMMENDED_PROVIDERS.map((prov) => (
                <div
                  key={prov.name}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${prov.avatarBg}`}
                      >
                        {prov.initials}
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-xs font-bold text-slate-900">
                          {prov.name}
                          <CheckCircle2 className="h-3.5 w-3.5 fill-[#06522E] text-white" />
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          <span className="font-bold text-slate-800">{prov.rating}</span>
                          <span>({prov.reviews})</span>
                        </div>
                      </div>
                    </div>
                    <Bookmark className="h-4 w-4 text-slate-400" />
                  </div>

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {prov.tags.map((tag, idx) => (
                      <span
                        key={tag}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          idx === 1 || tag.startsWith('+')
                            ? 'bg-[#EAF6EE] text-[#06522E]'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="mt-4 w-full rounded-xl border border-[#06522E]/30 bg-white py-2 text-xs font-semibold text-[#06522E] transition hover:bg-[#EAF6EE]"
                  >
                    View Profile
                  </button>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};
