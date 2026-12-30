import { authenticatedRequest } from "../super-admin-shared/api";

import type {
  ServicesResponse,
  CategoriesResponse,
} from "./types";

export async function getServices(
  signal?: AbortSignal
): Promise<ServicesResponse> {
  return authenticatedRequest<ServicesResponse>(
    "/api/services",
    {
      method: "GET",
      signal,
    }
  );
}

export async function getCategories(
  signal?: AbortSignal
): Promise<CategoriesResponse> {
  return authenticatedRequest<CategoriesResponse>(
    "/api/services/categories",
    {
      method: "GET",
      signal,
    }
  );
}
