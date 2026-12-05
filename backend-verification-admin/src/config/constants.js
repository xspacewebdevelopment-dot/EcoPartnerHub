import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '../..');

// Aligned with EcoPartnerHub prisma/schema.prisma enums
export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  PROVIDER: 'PROVIDER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
};

export const ADMIN_ROLES = [ROLES.ADMIN, ROLES.SUPER_ADMIN];

export const ACCOUNT_STATUSES = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  PENDING_VERIFICATION: 'PENDING_VERIFICATION',
  DEACTIVATED: 'DEACTIVATED',
  RESTRICTED: 'RESTRICTED',
};

export const VERIFICATION_STATUSES = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  INFO_REQUESTED: 'INFO_REQUESTED',
};

export const DOCUMENT_TYPES = [
  'BUSINESS_LICENSE',
  'TAX_CERTIFICATE',
  'IDENTITY_PROOF',
  'ADDRESS_PROOF',
  'PROFESSIONAL_CERTIFICATION',
  'INSURANCE_CERTIFICATE',
  'OTHER',
];

export const ENQUIRY_STATUSES = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  LEAD_MATCHED: 'LEAD_MATCHED',
  QUOTED: 'QUOTED',
  ACCEPTED: 'ACCEPTED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

export const ADMIN_PERMISSION_TYPES = {
  VERIFICATION_EXECUTIVE: 'VERIFICATION_EXECUTIVE',
  LEAD_OPERATIONS_EXECUTIVE: 'LEAD_OPERATIONS_EXECUTIVE',
  SUPPORT_AGENT: 'SUPPORT_AGENT',
  CONTENT_MODERATOR: 'CONTENT_MODERATOR',
  BILLING_MANAGER: 'BILLING_MANAGER',
};

export const PERMISSIONS = {
  DASHBOARD_READ: 'dashboard:read',
  CUSTOMER_READ: 'customer:read',
  PROVIDER_READ: 'provider:read',
  PROVIDER_VERIFY: 'provider:verify',
  DOCUMENT_READ: 'document:read',
  USER_STATUS_UPDATE: 'user:status_update',
  ENQUIRY_MONITOR: 'enquiry:monitor',
  AUDIT_READ: 'audit:read',
  ADMIN_READ: 'admin:read',
  ADMIN_INVITE: 'admin:invite',
  ADMIN_ROLE_ASSIGN: 'admin:role_assign',
  ADMIN_PERMISSIONS_UPDATE: 'admin:permissions_update',
};

export const ROLE_DEFAULT_PERMISSIONS = {
  [ROLES.CUSTOMER]: [],
  [ROLES.PROVIDER]: [],
  [ROLES.ADMIN]: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.PROVIDER_READ,
    PERMISSIONS.PROVIDER_VERIFY,
    PERMISSIONS.DOCUMENT_READ,
    PERMISSIONS.USER_STATUS_UPDATE,
    PERMISSIONS.ENQUIRY_MONITOR,
    PERMISSIONS.AUDIT_READ,
  ],
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
};

export const JWT_SECRET = process.env.JWT_SECRET || 'ecohub-dev-secret-change-in-production';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
export const PRIVATE_STORAGE_DIR = process.env.PRIVATE_STORAGE_DIR || path.join(ROOT_DIR, 'storage', 'private');
export const DB_PATH = process.env.DB_PATH || path.join(ROOT_DIR, 'data', 'ecohub.db');
