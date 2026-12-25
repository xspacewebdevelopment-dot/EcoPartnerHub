import { ADMIN_PERMISSION_TYPES, PERMISSIONS, ROLE_DEFAULT_PERMISSIONS } from '../config/constants.js';
import { getDb } from '../db/database.js';

const ADMIN_TYPE_BUNDLES = {
  [ADMIN_PERMISSION_TYPES.VERIFICATION_EXECUTIVE]: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.PROVIDER_READ,
    PERMISSIONS.PROVIDER_VERIFY,
    PERMISSIONS.DOCUMENT_READ,
    PERMISSIONS.AUDIT_READ,
  ],
  [ADMIN_PERMISSION_TYPES.LEAD_OPERATIONS_EXECUTIVE]: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.PROVIDER_READ,
    PERMISSIONS.ENQUIRY_MONITOR,
  ],
  [ADMIN_PERMISSION_TYPES.SUPPORT_AGENT]: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.ENQUIRY_MONITOR,
  ],
  [ADMIN_PERMISSION_TYPES.CONTENT_MODERATOR]: [PERMISSIONS.DASHBOARD_READ, PERMISSIONS.PROVIDER_READ],
  [ADMIN_PERMISSION_TYPES.BILLING_MANAGER]: [PERMISSIONS.DASHBOARD_READ],
};

/**
 * Computes effective permissions for a user by combining role defaults
 * with any explicit per-user permission grants/revocations (including EcoPartnerHub AdminPermissionType bundles).
 */
export function getEffectivePermissions(userId, role, db = getDb()) {
  const effective = new Set(ROLE_DEFAULT_PERMISSIONS[role] || []);
  const overrides = db
    .prepare('SELECT permission, granted FROM user_permissions WHERE user_id = ?')
    .all(userId);

  for (const row of overrides) {
    const bundle = ADMIN_TYPE_BUNDLES[row.permission];
    if (bundle) {
      for (const p of bundle) {
        if (row.granted === 1) effective.add(p);
        else effective.delete(p);
      }
    }
    if (row.granted === 1) {
      effective.add(row.permission);
    } else {
      effective.delete(row.permission);
    }
  }

  return Array.from(effective);
}
