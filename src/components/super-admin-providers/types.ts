export const VERIFICATION_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "INFO_REQUESTED",
] as const;

export const MEMBERSHIP_STATUSES = [
  "PENDING",
  "ACTIVE",
  "SUSPENDED",
  "EXPIRED",
  "CANCELLED",
] as const;

export type VerificationFilter =
  | "ALL"
  | "NO_PROFILE"
  | (typeof VERIFICATION_STATUSES)[number];

export type MembershipFilter =
  | "ALL"
  | "NO_PROFILE"
  | (typeof MEMBERSHIP_STATUSES)[number];

export type ProviderSort =
  | "newest"
  | "oldest"
  | "name";
