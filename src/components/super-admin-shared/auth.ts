import {
  authenticatedRequest,
  ApiError,
} from "./api";

interface CurrentUser {
  id: string;
  email: string;
  role: string;
  accountStatus: string;
}

interface CurrentUserResponse {
  success: boolean;
  user: CurrentUser;
}

export async function requireSuperAdmin(
  signal?: AbortSignal
): Promise<CurrentUser> {
  const response =
    await authenticatedRequest<CurrentUserResponse>(
      "/api/user/me",
      {
        method: "GET",
        signal,
      }
    );

  if (response.user.role !== "SUPER_ADMIN") {
    throw new ApiError(
      "You do not have permission to access the Super Admin panel.",
      403
    );
  }

  if (response.user.accountStatus !== "ACTIVE") {
    throw new ApiError(
      "Your account is not active.",
      403
    );
  }

  return response.user;
}
