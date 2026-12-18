export type MarketplaceId = "amazon" | "flipkart" | "meesho" | "myntra";

export type ServiceIconId =
  | "amazon"
  | "listing"
  | "photography"
  | "aplus"
  | "ppc";

export type SidebarIconId =
  | "dashboard"
  | "enquiries"
  | "services"
  | "orders"
  | "marketplace"
  | "profile"
  | "reviews"
  | "billing"
  | "analytics"
  | "team"
  | "settings";

export interface SidebarNavItem {
  label: string;
  icon: SidebarIconId;
  active?: boolean;
  badge?: number;
}

export interface SummaryStatCard {
  id: string;
  value: string;
  label: string;
  sublabel?: string;
  growth?: string;
  tone: "blue" | "green" | "amber" | "violet";
  icon: "users" | "briefcase" | "check" | "star";
}

export interface EnquiryItem {
  id: string;
  title: string;
  subtitle: string;
  timeAgo: string;
  status: "New" | "In Review" | "Interested";
  marketplace: MarketplaceId;
}

export interface ServiceItem {
  id: string;
  name: string;
  status: "Active";
  icon: ServiceIconId;
  menuStyle: "vertical" | "horizontal";
}

export interface ProjectSegment {
  label: string;
  count: number;
  dotColorClass: string;
  strokeColor: string;
}

export interface PerformanceStat {
  label: string;
  value: string;
  growth: string;
  icon: "eye" | "click" | "users" | "chart";
}

export interface QuotationItem {
  id: string;
  quotationNumber: string;
  title: string;
  client: string;
  amount: string;
  meta: string;
  status: "Sent" | "Accepted" | "Draft";
}

export interface ProjectOrderItem {
  id: string;
  orderNumber: string;
  title: string;
  client: string;
  amount: string;
  dueLabel: string;
  progress: number;
  status: "In Progress" | "Milestone Delivered" | "Completed";
}

export const SIDEBAR_NAV_ITEMS: SidebarNavItem[] = [
  { label: "Dashboard", icon: "dashboard", active: true },
  { label: "Enquiries & Leads", icon: "enquiries", badge: 12 },
  { label: "My Services", icon: "services" },
  { label: "Orders & Projects", icon: "orders" },
  { label: "Marketplace Presence", icon: "marketplace" },
  { label: "Company Profile", icon: "profile" },
  { label: "Reviews & Ratings", icon: "reviews" },
  { label: "Plans & Billing", icon: "billing" },
  { label: "Analytics & Reports", icon: "analytics" },
  { label: "Team & Access", icon: "team" },
  { label: "Settings", icon: "settings" },
];

export const SUMMARY_CARDS: SummaryStatCard[] = [
  {
    id: "total-enquiries",
    value: "48",
    label: "Total Enquiries",
    growth: "+32%",
    tone: "blue",
    icon: "users",
  },
  {
    id: "active-projects",
    value: "16",
    label: "Active Projects",
    growth: "+20%",
    tone: "green",
    icon: "briefcase",
  },
  {
    id: "completed-services",
    value: "28",
    label: "Completed Services",
    growth: "+40%",
    tone: "amber",
    icon: "check",
  },
  {
    id: "provider-rating",
    value: "4.8",
    label: "Provider Rating",
    sublabel: "(320 Reviews)",
    tone: "violet",
    icon: "star",
  },
];

export const NEW_ENQUIRIES: EnquiryItem[] = [
  {
    id: "enq-1",
    title: "Amazon Account Management",
    subtitle: "Account setup & catalog management",
    timeAgo: "10 min ago",
    status: "New",
    marketplace: "amazon",
  },
  {
    id: "enq-2",
    title: "Product Listing (50 SKUs)",
    subtitle: "Clothing category",
    timeAgo: "28 min ago",
    status: "New",
    marketplace: "flipkart",
  },
  {
    id: "enq-3",
    title: "A+ Content / Brand Store",
    subtitle: "Brand store design & content",
    timeAgo: "1 hour ago",
    status: "In Review",
    marketplace: "meesho",
  },
  {
    id: "enq-4",
    title: "Product Photography",
    subtitle: "Apparel & lifestyle products",
    timeAgo: "2 hours ago",
    status: "New",
    marketplace: "myntra",
  },
  {
    id: "enq-5",
    title: "PPC Campaign Management",
    subtitle: "Amazon ads setup & optimization",
    timeAgo: "3 hours ago",
    status: "Interested",
    marketplace: "amazon",
  },
];

export const MY_SERVICES: ServiceItem[] = [
  {
    id: "srv-1",
    name: "Marketplace Account Management",
    status: "Active",
    icon: "amazon",
    menuStyle: "vertical",
  },
  {
    id: "srv-2",
    name: "Product Listing & Cataloging",
    status: "Active",
    icon: "listing",
    menuStyle: "horizontal",
  },
  {
    id: "srv-3",
    name: "Product Photography",
    status: "Active",
    icon: "photography",
    menuStyle: "vertical",
  },
  {
    id: "srv-4",
    name: "A+ Content & Brand Store",
    status: "Active",
    icon: "aplus",
    menuStyle: "vertical",
  },
  {
    id: "srv-5",
    name: "Performance Marketing (PPC)",
    status: "Active",
    icon: "ppc",
    menuStyle: "horizontal",
  },
];

export const PROJECT_BREAKDOWN: ProjectSegment[] = [
  {
    label: "Active Projects",
    count: 16,
    dotColorClass: "bg-blue-600",
    strokeColor: "#2563eb",
  },
  {
    label: "Completed",
    count: 28,
    dotColorClass: "bg-emerald-500",
    strokeColor: "#22c55e",
  },
  {
    label: "In Review",
    count: 4,
    dotColorClass: "bg-amber-400",
    strokeColor: "#fbbf24",
  },
];

export const TOTAL_PROJECTS_COUNT = 48;

export const PERFORMANCE_STATS: PerformanceStat[] = [
  {
    label: "Profile Views",
    value: "2,840",
    growth: "+38%",
    icon: "eye",
  },
  {
    label: "Enquiry Clicks",
    value: "420",
    growth: "+26%",
    icon: "click",
  },
  {
    label: "New Enquiries",
    value: "48",
    growth: "+32%",
    icon: "users",
  },
  {
    label: "Conversions",
    value: "16",
    growth: "+20%",
    icon: "chart",
  },
];

export const RECENT_QUOTATIONS: QuotationItem[] = [
  {
    id: "qt-1",
    quotationNumber: "QT-2026-104",
    title: "Amazon Account Management & PPC",
    client: "Aarav Organics D2C",
    amount: "₹64,900",
    meta: "Accepted 2h ago",
    status: "Accepted",
  },
  {
    id: "qt-2",
    quotationNumber: "QT-2026-103",
    title: "Product Listing (50 SKUs)",
    client: "Urban Loom Apparels",
    amount: "₹29,500",
    meta: "Valid till 18 Dec",
    status: "Sent",
  },
  {
    id: "qt-3",
    quotationNumber: "QT-2026-102",
    title: "A+ Content & Brand Store",
    client: "KalaCraft Home",
    amount: "₹41,300",
    meta: "Saved yesterday",
    status: "Draft",
  },
  {
    id: "qt-4",
    quotationNumber: "QT-2026-101",
    title: "Product Photography (30 SKUs)",
    client: "Veda Naturals",
    amount: "₹18,880",
    meta: "Valid till 22 Dec",
    status: "Sent",
  },
];

export const RECENT_ORDERS: ProjectOrderItem[] = [
  {
    id: "ord-1",
    orderNumber: "ORD-2026-089",
    title: "Amazon Account Setup & PPC",
    client: "Aarav Organics D2C",
    amount: "₹64,900",
    dueLabel: "Due 24 Dec 2026",
    progress: 65,
    status: "In Progress",
  },
  {
    id: "ord-2",
    orderNumber: "ORD-2026-086",
    title: "Flipkart Catalog Launch (120 SKUs)",
    client: "Niva Wear",
    amount: "₹38,500",
    dueLabel: "Milestone 2 submitted",
    progress: 85,
    status: "Milestone Delivered",
  },
  {
    id: "ord-3",
    orderNumber: "ORD-2026-081",
    title: "Myntra Lifestyle Shoot",
    client: "Ziva Studio",
    amount: "₹24,000",
    dueLabel: "Delivered 04 Dec 2026",
    progress: 100,
    status: "Completed",
  },
];

export const PROVIDER_PROFILE_OVERVIEW = {
  businessName: "GrowTech Media",
  entityType: "LLP",
  verificationBadge: "Verified Level 2",
  locations: "Bengaluru, Mumbai, Delhi NCR",
  categories: ["Account Management", "Cataloging", "PPC"],
};
