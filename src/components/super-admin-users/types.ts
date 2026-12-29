export type UserRole =
  | "CUSTOMER"
  | "PROVIDER"
  | "ADMIN"
  | "SUPER_ADMIN";

export type AccountStatus =
  | "ACTIVE"
  | "SUSPENDED"
  | "PENDING_VERIFICATION"
  | "DEACTIVATED"
  | "RESTRICTED";

export interface CustomerProfile {
  fullName: string | null;
  businessName: string | null;
  city: string | null;
}

export interface ProviderProfile {
  displayName: string | null;
  legalName: string | null;
  verificationStatus: string;
  verificationLevel: string | number | null;
  membershipStatus: string;
}

export interface PlatformUser {
  id: string;
  email: string;
  phone: string | null;
  role: UserRole;
  accountStatus: AccountStatus;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  createdAt: string;
  customerProfile: CustomerProfile | null;
  providerProfile: ProviderProfile | null;
}

export interface UsersResponse {
  success: boolean;
  total: number;
  users: PlatformUser[];
}

export interface UpdateStatusInput {
  status: AccountStatus;
  reason?: string;
}

export interface CreateAdminInput {
  email: string;
  password: string;
  phone?: string;
}

export const USER_ROLES: UserRole[] = [
  "CUSTOMER",
  "PROVIDER",
  "ADMIN",
  "SUPER_ADMIN",
];

export const ACCOUNT_STATUSES: AccountStatus[] = [
  "ACTIVE",
  "SUSPENDED",
  "PENDING_VERIFICATION",
  "DEACTIVATED",
  "RESTRICTED",
];
