const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export const AUTH_TOKEN_KEY = 'ecopartnerhub_auth_token';

export interface BackendUser {
  id: string;
  email: string;
  phone: string | null;
  role: 'CUSTOMER' | 'PROVIDER' | 'ADMIN' | 'SUPER_ADMIN';
  accountStatus: 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION' | 'DEACTIVATED' | 'RESTRICTED';
  isEmailVerified?: boolean;
  isPhoneVerified?: boolean;
  customerProfile?: {
    id: string;
    fullName?: string | null;
    businessName?: string | null;
    businessType?: string | null;
    city?: string | null;
    marketplacePresence?: string[];
  } | null;
  providerProfile?: {
    id: string;
    legalName?: string | null;
    displayName?: string | null;
    businessName?: string | null;
    verificationStatus?: string | null;
  } | null;
  createdAt: string;
}

export interface AuthApiResult {
  ok: boolean;
  token?: string;
  user?: BackendUser;
  error?: string;
  networkError?: boolean;
}

export interface OtpApiResult {
  ok: boolean;
  code?: string;
  expiresAt?: string;
  error?: string;
  networkError?: boolean;
}

export function getStoredToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY) || sessionStorage.getItem(AUTH_TOKEN_KEY);
}

export function saveAuthToken(token: string, remember = true) {
  if (remember) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
  } else {
    sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

export function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
}

async function postJson<T = Record<string, unknown>>(
  path: string,
  body: Record<string, unknown>,
  token?: string | null
): Promise<{ status: number; ok: boolean; data: T; networkError?: boolean }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (res.status >= 502) {
      return { status: res.status, ok: false, data: {} as T, networkError: true };
    }

    const data = (await res.json().catch(() => ({}))) as T;
    return { status: res.status, ok: res.ok, data };
  } catch {
    return { status: 0, ok: false, data: {} as T, networkError: true };
  }
}

export async function loginWithBackend(
  email: string,
  password: string,
  remember = true
): Promise<AuthApiResult> {
  const res = await postJson<{
    success?: boolean;
    token?: string;
    user?: BackendUser;
    error?: string;
    message?: string;
  }>('/api/auth/login', { email: email.trim(), password });

  if (res.networkError) {
    return {
      ok: false,
      networkError: true,
      error: 'Authentication server is offline (http://localhost:3000).',
    };
  }

  if (!res.ok || !res.data?.success) {
    return {
      ok: false,
      error: res.data?.error || res.data?.message || `Login failed (${res.status})`,
    };
  }

  if (res.data.token) {
    saveAuthToken(res.data.token, remember);
  }

  return {
    ok: true,
    token: res.data.token,
    user: res.data.user,
  };
}

export async function registerCustomerWithBackend(payload: {
  email: string;
  password: string;
  phone?: string;
  fullName?: string;
  businessName?: string;
  businessType?: string;
  city?: string;
  marketplacePresence?: string[];
}): Promise<AuthApiResult> {
  const res = await postJson<{
    success?: boolean;
    token?: string;
    user?: BackendUser;
    error?: string;
    message?: string;
  }>('/api/auth/register/customer', payload);

  if (res.networkError) {
    return {
      ok: false,
      networkError: true,
      error: 'Authentication server is offline (http://localhost:3000).',
    };
  }

  if (!res.ok || !res.data?.success) {
    return {
      ok: false,
      error: res.data?.error || res.data?.message || `Registration failed (${res.status})`,
    };
  }

  if (res.data.token) {
    saveAuthToken(res.data.token, true);
  }

  return {
    ok: true,
    token: res.data.token,
    user: res.data.user,
  };
}

export async function registerProviderWithBackend(payload: {
  email: string;
  password: string;
  phone?: string;
  legalName: string;
  displayName: string;
  entityType?: string;
  operatingLocations?: string[];
  website?: string;
  bio?: string;
}): Promise<AuthApiResult> {
  const res = await postJson<{
    success?: boolean;
    token?: string;
    user?: BackendUser;
    error?: string;
    message?: string;
  }>('/api/auth/register/provider', payload);

  if (res.networkError) {
    return {
      ok: false,
      networkError: true,
      error: 'Authentication server is offline (http://localhost:3000).',
    };
  }

  if (!res.ok || !res.data?.success) {
    return {
      ok: false,
      error: res.data?.error || res.data?.message || `Registration failed (${res.status})`,
    };
  }

  if (res.data.token) {
    saveAuthToken(res.data.token, true);
  }

  return {
    ok: true,
    token: res.data.token,
    user: res.data.user,
  };
}

export async function sendPhoneOtpWithBackend(
  phone: string,
  token?: string | null
): Promise<OtpApiResult> {
  const res = await postJson<{
    success?: boolean;
    code?: string;
    expiresAt?: string;
    error?: string;
    message?: string;
  }>('/api/auth/verify-phone/send', { phone }, token);

  if (res.networkError) {
    return { ok: false, networkError: true, error: 'Authentication server is offline.' };
  }
  if (!res.ok || !res.data?.success) {
    return { ok: false, error: res.data?.error || res.data?.message || 'Failed to send OTP.' };
  }
  return { ok: true, code: res.data.code, expiresAt: res.data.expiresAt };
}

export async function confirmPhoneOtpWithBackend(
  code: string,
  phone: string,
  token?: string | null
): Promise<OtpApiResult> {
  const res = await postJson<{
    success?: boolean;
    error?: string;
    message?: string;
  }>('/api/auth/verify-phone/confirm', { code, phone }, token);

  if (res.networkError) {
    return { ok: false, networkError: true, error: 'Authentication server is offline.' };
  }
  if (!res.ok || !res.data?.success) {
    return { ok: false, error: res.data?.error || res.data?.message || 'Invalid OTP code.' };
  }
  return { ok: true };
}

export async function sendEmailOtpWithBackend(
  email: string,
  token?: string | null
): Promise<OtpApiResult> {
  const res = await postJson<{
    success?: boolean;
    code?: string;
    expiresAt?: string;
    error?: string;
    message?: string;
  }>('/api/auth/verify-email/send', { email }, token);

  if (res.networkError) {
    return { ok: false, networkError: true, error: 'Authentication server is offline.' };
  }
  if (!res.ok || !res.data?.success) {
    return { ok: false, error: res.data?.error || res.data?.message || 'Failed to send OTP.' };
  }
  return { ok: true, code: res.data.code, expiresAt: res.data.expiresAt };
}

export async function confirmEmailOtpWithBackend(
  code: string,
  email: string,
  token?: string | null
): Promise<OtpApiResult> {
  const res = await postJson<{
    success?: boolean;
    error?: string;
    message?: string;
  }>('/api/auth/verify-email/confirm', { code, email }, token);

  if (res.networkError) {
    return { ok: false, networkError: true, error: 'Authentication server is offline.' };
  }
  if (!res.ok || !res.data?.success) {
    return { ok: false, error: res.data?.error || res.data?.message || 'Invalid OTP code.' };
  }
  return { ok: true };
}

export async function logoutWithBackend(token: string | null): Promise<void> {
  clearAuthToken();
  if (!token) return;
  try {
    await fetch(`${API_BASE}/api/auth/logout`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    // Best-effort token revocation on backend
  }
}
