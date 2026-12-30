import type { Metadata } from "next";

import { ServiceManagementView } from "@/components/super-admin-services/ServiceManagementView";

export const metadata: Metadata = {
  title: "Service Management | EcoPartnerHub",
};

export default function ServiceManagementPage() {
  return <ServiceManagementView />;
}
