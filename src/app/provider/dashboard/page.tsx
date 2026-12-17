import type { Metadata } from "next";
import { ProviderDashboardView } from "@/components/provider-dashboard/ProviderDashboardView";

export const metadata: Metadata = {
  title: "Service Provider Dashboard | EcoPartnerHub",
  description:
    "Static Service Provider Dashboard UI for GrowTech Media on EcoPartnerHub.",
};

export default function ProviderDashboardPage() {
  return <ProviderDashboardView />;
}
