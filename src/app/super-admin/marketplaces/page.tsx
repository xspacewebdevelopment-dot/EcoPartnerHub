import type { Metadata } from "next";

import { MarketplaceManagementView } from "@/components/super-admin-marketplaces/MarketplaceManagementView";

export const metadata: Metadata = {
  title: "Marketplace Management | EcoPartnerHub",
};

export default function MarketplaceManagementPage() {
  return <MarketplaceManagementView />;
}
