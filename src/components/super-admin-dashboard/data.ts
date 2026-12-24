export const SIDEBAR_NAV_ITEMS = [
  { label: "Dashboard", icon: "dashboard", active: true },
  { label: "User Management", icon: "users", expandable: true },
  { label: "Provider Management", icon: "providers", expandable: true },
  { label: "Marketplace Management", icon: "marketplace", expandable: true },
  { label: "Service Management", icon: "services", expandable: true },
  { label: "Enquiries", icon: "enquiries" },
  { label: "Quotations", icon: "quotations" },
  { label: "Orders & Projects", icon: "orders" },
  { label: "Payments & Revenue", icon: "payments", expandable: true },
  { label: "Verification Requests", icon: "verification", badge: 12 },
  { label: "Complaints & Disputes", icon: "complaints", badge: 5 },
  { label: "Reports & Analytics", icon: "analytics" },
  { label: "Notifications", icon: "notifications" },
  { label: "System Settings", icon: "settings" },
  { label: "Audit Logs", icon: "logs" },
];

export const SUMMARY_CARDS = [
  {
    label: "Total Users",
    value: "24,580",
    change: "+12.5%",
    icon: "users",
    tone: "blue",
  },
  {
    label: "Total Providers",
    value: "3,248",
    change: "+8.2%",
    icon: "providers",
    tone: "green",
  },
  {
    label: "Total Enquiries",
    value: "8,642",
    change: "+15.3%",
    icon: "enquiries",
    tone: "violet",
  },
  {
    label: "Total Orders",
    value: "4,286",
    change: "+10.4%",
    icon: "orders",
    tone: "amber",
  },
  {
    label: "Total Revenue",
    value: "₹48.62L",
    change: "+18.6%",
    icon: "payments",
    tone: "green",
  },
];

export const PLATFORM_GROWTH = [
  { month: "Jan", users: 8000, providers: 900, orders: 1200 },
  { month: "Feb", users: 10500, providers: 1200, orders: 1700 },
  { month: "Mar", users: 12000, providers: 1500, orders: 2100 },
  { month: "Apr", users: 15500, providers: 1900, orders: 2600 },
  { month: "May", users: 19000, providers: 2500, orders: 3400 },
  { month: "Jun", users: 24580, providers: 3248, orders: 4286 },
];

export const REVENUE_OVERVIEW = [
  { month: "Jan", revenue: 4.2 },
  { month: "Feb", revenue: 5.8 },
  { month: "Mar", revenue: 5.1 },
  { month: "Apr", revenue: 7.4 },
  { month: "May", revenue: 8.6 },
  { month: "Jun", revenue: 10.2 },
];

export const MARKETPLACE_ENQUIRIES = [
  { name: "Amazon", percentage: 35, color: "#2563eb" },
  { name: "Flipkart", percentage: 25, color: "#10b981" },
  { name: "Meesho", percentage: 18, color: "#8b5cf6" },
  { name: "Shopify", percentage: 12, color: "#f59e0b" },
  { name: "Others", percentage: 10, color: "#94a3b8" },
];

export const SYSTEM_OVERVIEW = [
  { label: "System Uptime", value: "99.98%", status: "Operational" },
  { label: "API Response Time", value: "124 ms", status: "Normal" },
  { label: "Database Usage", value: "42%", status: "Healthy" },
  { label: "Active Incidents", value: "0", status: "No incidents" },
];

export const PENDING_ACTIONS = [
  { label: "Provider Verifications", count: 12, tone: "amber" },
  { label: "Complaints & Disputes", count: 5, tone: "red" },
  { label: "Pending Payouts", count: 8, tone: "blue" },
  { label: "Flagged Accounts", count: 3, tone: "violet" },
];

export const QUICK_ACTIONS = [
  { label: "Add Admin", icon: "users" },
  { label: "Manage Users", icon: "providers" },
  { label: "Verify Providers", icon: "verification" },
  { label: "Add Marketplace", icon: "marketplace" },
  { label: "Manage Services", icon: "services" },
  { label: "View Reports", icon: "analytics" },
  { label: "Send Notification", icon: "notifications" },
  { label: "System Settings", icon: "settings" },
];

export const RECENT_ACTIVITY = [
  {
    title: "New provider registered",
    description: "GrowTech Media joined the platform.",
    time: "5 minutes ago",
    tone: "blue",
  },
  {
    title: "Provider verification approved",
    description: "Digital Solutions was successfully verified.",
    time: "20 minutes ago",
    tone: "green",
  },
  {
    title: "New order created",
    description: "A customer placed a new service order.",
    time: "45 minutes ago",
    tone: "violet",
  },
  {
    title: "Payment received",
    description: "A payment of ₹25,000 was completed.",
    time: "1 hour ago",
    tone: "green",
  },
  {
    title: "New complaint submitted",
    description: "A customer raised a service complaint.",
    time: "2 hours ago",
    tone: "amber",
  },
];

export const MARKETPLACE_REVENUE = [
  { name: "Amazon", orders: 1428, revenue: "₹18.42L", growth: "+15.2%" },
  { name: "Flipkart", orders: 1086, revenue: "₹12.86L", growth: "+12.8%" },
  { name: "Meesho", orders: 842, revenue: "₹8.24L", growth: "+10.5%" },
  { name: "Shopify", orders: 568, revenue: "₹5.68L", growth: "+8.4%" },
  { name: "Others", orders: 362, revenue: "₹3.42L", growth: "+5.2%" },
];
