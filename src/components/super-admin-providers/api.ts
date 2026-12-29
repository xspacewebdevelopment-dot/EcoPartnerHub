import { getUsers } from "../super-admin-users/api";
import type { UsersResponse } from "../super-admin-users/types";

export async function getProviders(
  signal?: AbortSignal
): Promise<UsersResponse> {
  return getUsers("PROVIDER", signal);
}
