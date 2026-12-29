import {
  authenticatedRequest,
} from "../super-admin-shared/api";

import type {
  UserRole,
  AccountStatus,
  UsersResponse,
  UpdateStatusInput,
  CreateAdminInput,
} from "./types";

interface UpdateStatusResponse {
  success: boolean;
  message: string;
  user: {
    id: string;
    email: string;
    role: UserRole;
    accountStatus: AccountStatus;
    updatedAt: string;
  };
}

interface CreateAdminResponse {
  success: boolean;
  message: string;
  admin: {
    id: string;
    email: string;
    role: UserRole;
    accountStatus: AccountStatus;
    createdAt: string;
  };
}

export async function getUsers(
  role?: UserRole,
  signal?: AbortSignal
): Promise<UsersResponse> {
  const params = new URLSearchParams();

  if (role) {
    params.set("role", role);
  }

  const query = params.toString();

  return authenticatedRequest<UsersResponse>(
    `/api/admin/users${query ? `?${query}` : ""}`,
    {
      method: "GET",
      signal,
    }
  );
}

export async function updateUserStatus(
  userId: string,
  input: UpdateStatusInput
): Promise<UpdateStatusResponse> {
  return authenticatedRequest<UpdateStatusResponse>(
    `/api/admin/users/${encodeURIComponent(userId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  );
}

export async function createAdmin(
  input: CreateAdminInput
): Promise<CreateAdminResponse> {
  return authenticatedRequest<CreateAdminResponse>(
    "/api/super-admin/admins",
    {
      method: "POST",
      body: JSON.stringify(input),
    }
  );
}
