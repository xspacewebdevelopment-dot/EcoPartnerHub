export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function authenticatedRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new ApiError(
      "Please log in to continue.",
      401
    );
  }

  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${token}`);

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || data?.success === false) {
    throw new ApiError(
      data?.error ||
        data?.message ||
        `Request failed (${response.status})`,
      response.status
    );
  }

  if (!data) {
    throw new ApiError(
      "Invalid response from the server.",
      response.status
    );
  }

  return data as T;
}
