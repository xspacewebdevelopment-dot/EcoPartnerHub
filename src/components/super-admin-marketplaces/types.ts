export type MarketplaceType =
  | "REGIONAL"
  | "INDUSTRY_VERTICAL"
  | "GLOBAL";

export interface Marketplace {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  type: MarketplaceType;
  regionCode: string | null;
  currency: string;
}

export interface MarketplacesResponse {
  success: boolean;
  count: number;
  data: Marketplace[];
}

export type MarketplaceTypeFilter =
  | "ALL"
  | MarketplaceType;

export type MarketplaceSort =
  | "name-asc"
  | "name-desc"
  | "type"
  | "region";

export const MARKETPLACE_TYPES: MarketplaceType[] = [
  "REGIONAL",
  "INDUSTRY_VERTICAL",
  "GLOBAL",
];

export const MARKETPLACE_TYPE_LABELS: Record<
  MarketplaceType,
  string
> = {
  REGIONAL: "Regional",
  INDUSTRY_VERTICAL: "Industry Vertical",
  GLOBAL: "Global",
};
