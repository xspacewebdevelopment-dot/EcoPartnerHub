import type { Metadata } from "next";
import { ProviderManagementView } from "@/components/super-admin-providers/ProviderManagementView";

export const metadata: Metadata = {
  title: "Provider Management | EcoPartnerHub",
};

export default function ProviderManagementPage() {
  return <ProviderManagementView />;
}
