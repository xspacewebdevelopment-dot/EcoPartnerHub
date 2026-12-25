import express from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import {
  ACCOUNT_STATUSES,
  ADMIN_PERMISSION_TYPES,
  ADMIN_ROLES,
  PERMISSIONS,
  ROLES,
} from '../config/constants.js';
import { getDb } from '../db/database.js';
import { authenticate, authorizeRoles, requirePermission } from '../middleware/auth.js';
import { recordAuditLog } from '../services/auditService.js';
import { getEffectivePermissions } from '../services/permissionService.js';

const router = express.Router();
const ALL_VALID_PERMISSIONS = new Set([
  ...Object.values(PERMISSIONS),
  ...Object.values(ADMIN_PERMISSION_TYPES),
]);

router.use(authenticate, authorizeRoles(...ADMIN_ROLES));

// 1. Get administrator list
router.get('/admins', requirePermission(PERMISSIONS.ADMIN_READ), (_req, res) => {
  const db = getDb();
  const admins = db
    .prepare(`
      SELECT id, email, name, role, account_status, phone, created_at, updated_at
      FROM users
      WHERE role IN ('ADMIN', 'SUPER_ADMIN')
      ORDER BY created_at DESC
    `)
    .all()
    .map((admin) => ({
      ...admin,
      permissions: getEffectivePermissions(admin.id, admin.role, db),
    }));

  const invitations = db
    .prepare(`
      SELECT id, email, name, role, permissions_json, invited_by, status, expires_at, created_at
      FROM admin_invitations
      ORDER BY created_at DESC
    `)
    .all();

  return res.status(200).json({
    success: true,
    count: admins.length,
    admins,
    invitations,
  });
});

// 2. Create / invite administrator (supports both POST /admins and POST /admins/invite)
function inviteAdminHandler(req, res) {
  const {
    email,
    name = 'Invited Administrator',
    role = ROLES.ADMIN,
    permissions = [],
    password,
    temporaryPassword = 'TempPassword123!',
  } = req.body || {};

  if (!email) {
    return res.status(400).json({
      success: false,
      error: 'email is required.',
    });
  }

  if (!ADMIN_ROLES.includes(role)) {
    return res.status(400).json({
      success: false,
      error: `Invalid admin role. Allowed: ${ADMIN_ROLES.join(', ')}`,
    });
  }

  for (const perm of permissions) {
    if (!ALL_VALID_PERMISSIONS.has(perm)) {
      return res.status(400).json({
        success: false,
        error: `Unknown permission: ${perm}`,
      });
    }
  }

  const db = getDb();
  const normalizedEmail = email.toLowerCase().trim();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({
      success: false,
      error: 'An account with this email address already exists',
      statusCode: 409,
    });
  }

  const now = new Date().toISOString();
  const adminId = `usr-${uuidv4()}`;
  const inviteId = `inv-${uuidv4()}`;
  const inviteToken = uuidv4();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const passwordHash = bcrypt.hashSync(password || temporaryPassword, 10);

  db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, account_status, token_version, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
  `).run(adminId, normalizedEmail, passwordHash, name.trim(), role, ACCOUNT_STATUSES.ACTIVE, now, now);

  if (permissions.length > 0) {
    const insertPerm = db.prepare(`
      INSERT INTO user_permissions (user_id, permission, granted, updated_by, updated_at)
      VALUES (?, ?, 1, ?, ?)
    `);
    for (const perm of permissions) {
      insertPerm.run(adminId, perm, req.user.id, now);
    }
  }

  db.prepare(`
    INSERT INTO admin_invitations (
      id, email, name, role, permissions_json, invited_by, invite_token, status, expires_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    inviteId,
    normalizedEmail,
    name.trim(),
    role,
    JSON.stringify(permissions),
    req.user.id,
    inviteToken,
    'ACCEPTED',
    expiresAt,
    now
  );

  recordAuditLog({
    actorId: req.user.id,
    actorRole: req.user.role,
    action: 'ADMIN_INVITED',
    targetType: 'User',
    targetId: adminId,
    details: { email: normalizedEmail, role, permissions, invite_id: inviteId },
    ipAddress: req.ip,
  }, db);

  return res.status(201).json({
    success: true,
    message: 'Administrator created and invited successfully.',
    administrator: {
      id: adminId,
      email: normalizedEmail,
      name: name.trim(),
      role,
      account_status: ACCOUNT_STATUSES.ACTIVE,
      permissions: getEffectivePermissions(adminId, role, db),
    },
    invitation: {
      id: inviteId,
      invite_token: inviteToken,
      expires_at: expiresAt,
    },
  });
}

router.post('/admins', requirePermission(PERMISSIONS.ADMIN_INVITE), inviteAdminHandler);
router.post('/admins/invite', requirePermission(PERMISSIONS.ADMIN_INVITE), inviteAdminHandler);

// 3. Get administrator details
router.get('/admins/:adminId', requirePermission(PERMISSIONS.ADMIN_READ), (req, res) => {
  const { adminId } = req.params;
  const db = getDb();

  const admin = db
    .prepare(`
      SELECT id, email, name, role, account_status, phone, created_at, updated_at
      FROM users
      WHERE id = ? AND role IN ('ADMIN', 'SUPER_ADMIN')
    `)
    .get(adminId);

  if (!admin) {
    return res.status(404).json({ success: false, error: 'Administrator not found.' });
  }

  const permissionOverrides = db
    .prepare('SELECT permission, granted, updated_by, updated_at FROM user_permissions WHERE user_id = ?')
    .all(adminId);

  const recentActions = db
    .prepare(`
      SELECT id, action, target_type, target_id, created_at
      FROM audit_logs
      WHERE actor_id = ?
      ORDER BY created_at DESC
      LIMIT 10
    `)
    .all(adminId);

  return res.status(200).json({
    success: true,
    administrator: {
      ...admin,
      permissions: getEffectivePermissions(admin.id, admin.role, db),
      permission_overrides: permissionOverrides,
      recent_actions: recentActions,
    },
  });
});

// 4. Assign roles and permissions
router.put('/admins/:adminId/roles', requirePermission(PERMISSIONS.ADMIN_ROLE_ASSIGN), (req, res) => {
  const { adminId } = req.params;
  const { role, permissions } = req.body || {};

  if (!role || !ADMIN_ROLES.includes(role)) {
    return res.status(400).json({
      success: false,
      error: `Valid admin role required: ${ADMIN_ROLES.join(', ')}`,
    });
  }

  const db = getDb();
  const admin = db
    .prepare(`SELECT id, role, email, name FROM users WHERE id = ? AND role IN ('ADMIN', 'SUPER_ADMIN')`)
    .get(adminId);

  if (!admin) {
    return res.status(404).json({ success: false, error: 'Administrator not found.' });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE users SET role = ?, updated_at = ? WHERE id = ?').run(role, now, adminId);

  if (Array.isArray(permissions)) {
    for (const perm of permissions) {
      if (!ALL_VALID_PERMISSIONS.has(perm)) {
        return res.status(400).json({ success: false, error: `Unknown permission: ${perm}` });
      }
    }
    db.prepare('DELETE FROM user_permissions WHERE user_id = ?').run(adminId);
    const insertPerm = db.prepare(`
      INSERT INTO user_permissions (user_id, permission, granted, updated_by, updated_at)
      VALUES (?, ?, 1, ?, ?)
    `);
    for (const perm of permissions) {
      insertPerm.run(adminId, perm, req.user.id, now);
    }
  }

  recordAuditLog({
    actorId: req.user.id,
    actorRole: req.user.role,
    action: 'ADMIN_ROLE_ASSIGNED',
    targetType: 'User',
    targetId: adminId,
    details: { previous_role: admin.role, new_role: role, custom_permissions: permissions || null },
    ipAddress: req.ip,
  }, db);

  return res.status(200).json({
    success: true,
    message: 'Administrator role and permissions assigned.',
    administrator: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role,
      permissions: getEffectivePermissions(adminId, role, db),
    },
  });
});

// 5. Update authorized administrator permissions
router.patch(
  '/admins/:adminId/permissions',
  requirePermission(PERMISSIONS.ADMIN_PERMISSIONS_UPDATE),
  (req, res) => {
    const { adminId } = req.params;
    const { grant = [], revoke = [] } = req.body || {};

    if (!Array.isArray(grant) || !Array.isArray(revoke)) {
      return res.status(400).json({
        success: false,
        error: 'grant and revoke must be arrays of permission keys.',
      });
    }

    for (const perm of [...grant, ...revoke]) {
      if (!ALL_VALID_PERMISSIONS.has(perm)) {
        return res.status(400).json({ success: false, error: `Unknown permission: ${perm}` });
      }
    }

    const db = getDb();
    const admin = db
      .prepare(`SELECT id, role, email, name FROM users WHERE id = ? AND role IN ('ADMIN', 'SUPER_ADMIN')`)
      .get(adminId);

    if (!admin) {
      return res.status(404).json({ success: false, error: 'Administrator not found.' });
    }

    const now = new Date().toISOString();
    const upsertPerm = db.prepare(`
      INSERT INTO user_permissions (user_id, permission, granted, updated_by, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id, permission) DO UPDATE SET
        granted = excluded.granted,
        updated_by = excluded.updated_by,
        updated_at = excluded.updated_at
    `);

    for (const perm of grant) {
      upsertPerm.run(adminId, perm, 1, req.user.id, now);
    }
    for (const perm of revoke) {
      upsertPerm.run(adminId, perm, 0, req.user.id, now);
    }

    recordAuditLog({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'ADMIN_PERMISSIONS_UPDATED',
      targetType: 'User',
      targetId: adminId,
      details: { grant, revoke },
      ipAddress: req.ip,
    }, db);

    return res.status(200).json({
      success: true,
      message: 'Administrator permissions updated.',
      administrator: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        permissions: getEffectivePermissions(adminId, admin.role, db),
      },
    });
  }
);

export default router;
