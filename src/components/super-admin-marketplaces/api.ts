import { authenticatedRequest } from "../super-admin-shared/api";

import type {
  MarketplacesResponse,
} from "./types";

export async function getMarketplaces(
  signal?: AbortSignal
): Promise<MarketplacesResponse> {
  return authenticatedRequest<MarketplacesResponse>(
    "/api/marketplaces",
    {
      method: "GET",
      signal,
    }
  );
}
