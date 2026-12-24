import type { Metadata } from "next";
import { SuperAdminDashboardView } from "@/components/super-admin-dashboard/SuperAdminDashboardView";

export const metadata: Metadata = {
  title: "Super Admin Dashboard | EcoPartnerHub",
  description: "Super Admin Dashboard for monitoring and managing the EcoPartnerHub platform.",
};

export default function SuperAdminDashboardPage() {
  return <SuperAdminDashboardView />;
}
