import express from 'express';
import {
  ACCOUNT_STATUSES,
  ADMIN_ROLES,
  ENQUIRY_STATUSES,
  PERMISSIONS,
  ROLES,
} from '../config/constants.js';
import { getDb } from '../db/database.js';
import { authenticate, authorizeRoles, requirePermission } from '../middleware/auth.js';
import { recordAuditLog } from '../services/auditService.js';

const router = express.Router();

router.use(authenticate, authorizeRoles(...ADMIN_ROLES));

function getDashboardSummaryHandler(_req, res) {
  const db = getDb();

  const totalUsers = db.prepare(`SELECT COUNT(*) AS count FROM users`).get().count;
  const customerCount = db
    .prepare(`SELECT COUNT(*) AS count FROM users WHERE role = 'CUSTOMER'`)
    .get().count;
  const providerCount = db
    .prepare(`SELECT COUNT(*) AS count FROM users WHERE role = 'PROVIDER'`)
    .get().count;

  const appStatsRows = db
    .prepare(`SELECT status, COUNT(*) AS count FROM verification_applications GROUP BY status`)
    .all();
  const verificationStats = {
    PENDING: 0,
    INFO_REQUESTED: 0,
    APPROVED: 0,
    REJECTED: 0,
  };
  for (const row of appStatsRows) {
    verificationStats[row.status] = row.count;
  }

  const enquiryStatsRows = db
    .prepare(`SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status`)
    .all();
  const enquiryStats = {
    OPEN: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
    CLOSED: 0,
  };
  for (const row of enquiryStatsRows) {
    enquiryStats[row.status] = (enquiryStats[row.status] || 0) + row.count;
  }

  const recentAuditActions = db
    .prepare(`
      SELECT id, actor_id, actor_role, action, target_type, target_id, created_at
      FROM audit_logs
      ORDER BY created_at DESC
      LIMIT 10
    `)
    .all();

  return res.status(200).json({
    success: true,
    message: 'Operations Admin Dashboard Summary',
    summary: {
      total_users: totalUsers,
      total_customers: customerCount,
      total_providers: providerCount,
      verification_applications: verificationStats,
      enquiries: enquiryStats,
      recent_audit_actions: recentAuditActions,
    },
  });
}

// 1. Get admin dashboard summary (supports both /dashboard and /dashboard/summary)
router.get('/dashboard', requirePermission(PERMISSIONS.DASHBOARD_READ), getDashboardSummaryHandler);
router.get('/dashboard/summary', requirePermission(PERMISSIONS.DASHBOARD_READ), getDashboardSummaryHandler);

// 2. Get customer list
router.get('/customers', requirePermission(PERMISSIONS.CUSTOMER_READ), (req, res) => {
  const { status, search } = req.query;
  const db = getDb();

  let query = `
    SELECT id, email, name, role, account_status, phone, created_at, updated_at
    FROM users
    WHERE role = 'CUSTOMER'
  `;
  const params = [];

  if (status) {
    query += ' AND account_status = ?';
    params.push(status);
  }
  if (search) {
    query += ' AND (name LIKE ? OR email LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  query += ' ORDER BY created_at DESC';

  const customers = db.prepare(query).all(...params);
  return res.status(200).json({ success: true, count: customers.length, customers });
});

// 3. Get provider list
router.get('/providers', requirePermission(PERMISSIONS.PROVIDER_READ), (req, res) => {
  const { status, verificationStatus } = req.query;
  const db = getDb();

  let query = `
    SELECT u.id, u.email, u.name, u.role, u.account_status, u.phone, u.created_at,
           va.id AS latest_application_id,
           va.business_name,
           va.status AS verification_status,
           va.submitted_at
    FROM users u
    LEFT JOIN verification_applications va
      ON va.id = (
        SELECT id FROM verification_applications
        WHERE provider_id = u.id
        ORDER BY submitted_at DESC
        LIMIT 1
      )
    WHERE u.role = 'PROVIDER'
  `;
  const params = [];

  if (status) {
    query += ' AND u.account_status = ?';
    params.push(status);
  }
  if (verificationStatus) {
    query += ' AND va.status = ?';
    params.push(verificationStatus);
  }
  query += ' ORDER BY u.created_at DESC';

  const providers = db.prepare(query).all(...params);
  return res.status(200).json({ success: true, count: providers.length, providers });
});

// 4. Get pending provider applications
router.get('/providers/pending', requirePermission(PERMISSIONS.PROVIDER_READ), (_req, res) => {
  const db = getDb();
  const applications = db
    .prepare(`
      SELECT va.*, u.name AS provider_name, u.email AS provider_email, u.account_status,
             (SELECT COUNT(*) FROM verification_documents vd WHERE vd.application_id = va.id) AS document_count
      FROM verification_applications va
      JOIN users u ON u.id = va.provider_id
      WHERE va.status = 'PENDING'
      ORDER BY va.submitted_at ASC
    `)
    .all();

  return res.status(200).json({ success: true, count: applications.length, applications });
});

// 5. Get provider details
router.get('/providers/:providerId', requirePermission(PERMISSIONS.PROVIDER_READ), (req, res) => {
  const { providerId } = req.params;
  const db = getDb();

  const provider = db
    .prepare(`
      SELECT id, email, name, role, account_status, phone, created_at, updated_at
      FROM users
      WHERE id = ? AND role = 'PROVIDER'
    `)
    .get(providerId);

  if (!provider) {
    return res.status(404).json({ success: false, error: 'Provider not found.' });
  }

  const applications = db
    .prepare('SELECT * FROM verification_applications WHERE provider_id = ? ORDER BY submitted_at DESC')
    .all(providerId);

  const documents = db
    .prepare(`
      SELECT id, application_id, document_type, original_filename, mime_type, size_bytes, uploaded_at
      FROM verification_documents
      WHERE provider_id = ?
      ORDER BY uploaded_at DESC
    `)
    .all(providerId);

  return res.status(200).json({
    success: true,
    provider,
    applications,
    documents,
  });
});

function updateUserStatusHandler(req, res) {
  const { userId } = req.params;
  const { status, reason = null } = req.body || {};

  if (!status || !Object.values(ACCOUNT_STATUSES).includes(status)) {
    return res.status(400).json({
      success: false,
      error: `Valid status required: [${Object.values(ACCOUNT_STATUSES).join(', ')}]`,
    });
  }

  if (userId === req.user.id) {
    return res.status(400).json({
      success: false,
      error: 'Administrators cannot change their own account status.',
    });
  }

  const db = getDb();
  const targetUser = db
    .prepare('SELECT id, email, name, role, account_status, token_version FROM users WHERE id = ?')
    .get(userId);

  if (!targetUser) {
    return res.status(404).json({ success: false, error: 'Target user not found.' });
  }

  if (ADMIN_ROLES.includes(targetUser.role) && req.user.role !== ROLES.SUPER_ADMIN) {
    return res.status(403).json({
      success: false,
      error: 'Forbidden: Only a Super Admin can alter another administrator account.',
    });
  }

  const now = new Date().toISOString();
  const nextTokenVersion =
    status === ACCOUNT_STATUSES.SUSPENDED ? targetUser.token_version + 1 : targetUser.token_version;

  db.prepare('UPDATE users SET account_status = ?, token_version = ?, updated_at = ? WHERE id = ?').run(
    status,
    nextTokenVersion,
    now,
    userId
  );

  recordAuditLog({
    actorId: req.user.id,
    actorRole: req.user.role,
    action: `ACCOUNT_${status}`,
    targetType: 'USER',
    targetId: userId,
    details: {
      previous_status: targetUser.account_status,
      new_status: status,
      reason,
    },
    ipAddress: req.ip,
  }, db);

  return res.status(200).json({
    success: true,
    message: `User account status updated to ${status}`,
    user: {
      id: targetUser.id,
      email: targetUser.email,
      name: targetUser.name,
      role: targetUser.role,
      account_status: status,
      updated_at: now,
    },
  });
}

// 6. Update account status where authorized (supports both /accounts/:userId/status and /users/:userId/status)
router.patch('/accounts/:userId/status', requirePermission(PERMISSIONS.USER_STATUS_UPDATE), updateUserStatusHandler);
router.patch('/users/:userId/status', requirePermission(PERMISSIONS.USER_STATUS_UPDATE), updateUserStatusHandler);

// 7. Monitor enquiries
router.get('/enquiries', requirePermission(PERMISSIONS.ENQUIRY_MONITOR), (req, res) => {
  const { status } = req.query;
  const db = getDb();

  let query = `
    SELECT e.*,
           c.name AS customer_name, c.email AS customer_email,
           p.name AS provider_name
    FROM enquiries e
    JOIN users c ON c.id = e.customer_id
    LEFT JOIN users p ON p.id = e.provider_id
  `;
  const params = [];

  if (status) {
    query += ' WHERE e.status = ?';
    params.push(status);
  }
  query += ' ORDER BY e.created_at DESC';

  const enquiries = db.prepare(query).all(...params);
  return res.status(200).json({ success: true, count: enquiries.length, enquiries });
});

// 8. Update enquiry status
router.patch('/enquiries/:enquiryId', requirePermission(PERMISSIONS.ENQUIRY_MONITOR), (req, res) => {
  const { enquiryId } = req.params;
  const { status, resolution_notes = null } = req.body || {};

  if (!status || !Object.values(ENQUIRY_STATUSES).includes(status)) {
    return res.status(400).json({
      success: false,
      error: `Invalid enquiry status. Allowed: ${Object.values(ENQUIRY_STATUSES).join(', ')}`,
    });
  }

  const db = getDb();
  const enquiry = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(enquiryId);
  if (!enquiry) {
    return res.status(404).json({ success: false, error: 'Enquiry not found.' });
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE enquiries
    SET status = ?, assigned_admin_id = ?, resolution_notes = ?, updated_at = ?
    WHERE id = ?
  `).run(status, req.user.id, resolution_notes, now, enquiryId);

  recordAuditLog({
    actorId: req.user.id,
    actorRole: req.user.role,
    action: 'ENQUIRY_UPDATED',
    targetType: 'ENQUIRY',
    targetId: enquiryId,
    details: { previous_status: enquiry.status, new_status: status, resolution_notes },
    ipAddress: req.ip,
  }, db);

  const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(enquiryId);
  return res.status(200).json({
    success: true,
    message: 'Enquiry updated.',
    enquiry: updated,
  });
});

// 9. View audit logs
router.get('/audit-logs', requirePermission(PERMISSIONS.AUDIT_READ), (req, res) => {
  const { limit = 50 } = req.query;
  const parsedLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const db = getDb();

  const logs = db
    .prepare(`
      SELECT al.*, u.name AS actor_name, u.email AS actor_email
      FROM audit_logs al
      LEFT JOIN users u ON u.id = al.actor_id
      ORDER BY al.created_at DESC
      LIMIT ?
    `)
    .all(parsedLimit);

  return res.status(200).json({ success: true, count: logs.length, logs });
});

export default router;
