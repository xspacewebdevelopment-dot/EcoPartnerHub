import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  ADMIN_ROLES,
  DOCUMENT_TYPES,
  PERMISSIONS,
  PRIVATE_STORAGE_DIR,
  ROLES,
  VERIFICATION_STATUSES,
} from '../config/constants.js';
import { getDb } from '../db/database.js';
import { authenticate, authorizeRoles, requirePermission } from '../middleware/auth.js';
import { privateDocumentUpload } from '../middleware/upload.js';
import { recordAuditLog } from '../services/auditService.js';

const router = express.Router();

function appendVerificationHistory(db, {
  applicationId,
  action,
  fromStatus,
  toStatus,
  performedBy,
  performedByRole,
  notes,
}) {
  const id = uuidv4();
  const createdAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO verification_history (
      id, application_id, action, from_status, to_status,
      performed_by, performed_by_role, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, applicationId, action, fromStatus, toStatus, performedBy, performedByRole, notes || null, createdAt);

  return { id, createdAt };
}

function getApplicationWithRelations(db, applicationId) {
  const application = db
    .prepare(`
      SELECT va.*, u.name AS provider_name, u.email AS provider_email
      FROM verification_applications va
      JOIN users u ON u.id = va.provider_id
      WHERE va.id = ?
    `)
    .get(applicationId);

  if (!application) return null;

  const documents = db
    .prepare(`
      SELECT id, application_id, provider_id, document_type, original_filename, mime_type, size_bytes, uploaded_at
      FROM verification_documents
      WHERE application_id = ?
      ORDER BY uploaded_at DESC
    `)
    .all(applicationId);

  const history = db
    .prepare(`
      SELECT vh.*, u.name AS performed_by_name
      FROM verification_history vh
      LEFT JOIN users u ON u.id = vh.performed_by
      WHERE vh.application_id = ?
      ORDER BY vh.created_at ASC
    `)
    .all(applicationId);

  return { ...application, documents, history };
}

// 1. Provider submits a verification application
router.post(
  '/applications',
  authenticate,
  authorizeRoles(ROLES.PROVIDER),
  (req, res) => {
    const {
      business_name,
      business_registration_no,
      service_category,
      address,
      notes = null,
    } = req.body || {};

    if (!business_name || !business_registration_no || !service_category || !address) {
      return res.status(400).json({
        success: false,
        error: 'business_name, business_registration_no, service_category, and address are required.',
        message: 'business_name, business_registration_no, service_category, and address are required.',
      });
    }

    const db = getDb();
    const activeApp = db
      .prepare(`
        SELECT id, status FROM verification_applications
        WHERE provider_id = ? AND status IN ('PENDING', 'APPROVED')
      `)
      .get(req.user.id);

    if (activeApp) {
      return res.status(409).json({
        success: false,
        error: `You already have an application with status ${activeApp.status}.`,
        message: `You already have an application with status ${activeApp.status}.`,
        application_id: activeApp.id,
      });
    }

    const id = `app-${uuidv4()}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO verification_applications (
        id, provider_id, business_name, business_registration_no,
        service_category, address, notes, status, submitted_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      req.user.id,
      business_name.trim(),
      business_registration_no.trim(),
      service_category.trim(),
      address.trim(),
      notes,
      VERIFICATION_STATUSES.PENDING,
      now,
      now
    );

    appendVerificationHistory(db, {
      applicationId: id,
      action: 'SUBMITTED',
      fromStatus: null,
      toStatus: VERIFICATION_STATUSES.PENDING,
      performedBy: req.user.id,
      performedByRole: req.user.role,
      notes: 'Verification application submitted.',
    });

    const application = getApplicationWithRelations(db, id);
    return res.status(201).json({
      success: true,
      message: 'Verification application submitted successfully.',
      application,
    });
  }
);

// 2. Provider uploads verification document to private storage
router.post(
  '/applications/:applicationId/documents',
  authenticate,
  authorizeRoles(ROLES.PROVIDER),
  privateDocumentUpload.single('document'),
  (req, res) => {
    const { applicationId } = req.params;
    const documentType = req.body?.document_type || 'OTHER';

    if (!DOCUMENT_TYPES.includes(documentType)) {
      if (req.file) fs.rmSync(req.file.path, { force: true });
      return res.status(400).json({
        success: false,
        error: `Invalid document_type. Allowed: ${DOCUMENT_TYPES.join(', ')}`,
        message: `Invalid document_type. Allowed: ${DOCUMENT_TYPES.join(', ')}`,
      });
    }

    const db = getDb();
    const application = db
      .prepare('SELECT * FROM verification_applications WHERE id = ?')
      .get(applicationId);

    if (!application) {
      if (req.file) fs.rmSync(req.file.path, { force: true });
      return res.status(404).json({ success: false, error: 'Verification application not found.' });
    }

    if (application.provider_id !== req.user.id) {
      if (req.file) fs.rmSync(req.file.path, { force: true });
      return res.status(403).json({
        success: false,
        error: 'You can only upload documents to your own verification application.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No document file provided. Use multipart field name "document".',
      });
    }

    const docId = `doc-${uuidv4()}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO verification_documents (
        id, application_id, provider_id, document_type,
        original_filename, storage_key, mime_type, size_bytes, uploaded_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      docId,
      applicationId,
      req.user.id,
      documentType,
      req.file.originalname,
      req.file.filename,
      req.file.mimetype,
      req.file.size,
      now
    );

    appendVerificationHistory(db, {
      applicationId,
      action: 'DOCUMENT_UPLOADED',
      fromStatus: application.status,
      toStatus: application.status,
      performedBy: req.user.id,
      performedByRole: req.user.role,
      notes: `Uploaded ${documentType}: ${req.file.originalname}`,
    });

    return res.status(201).json({
      success: true,
      message: 'Verification document uploaded to private storage.',
      document: {
        id: docId,
        application_id: applicationId,
        document_type: documentType,
        original_filename: req.file.originalname,
        mime_type: req.file.mimetype,
        size_bytes: req.file.size,
        uploaded_at: now,
      },
    });
  }
);

// 3. Private document download/access (owner provider or authorized admin only)
router.get('/documents/:documentId', authenticate, (req, res) => {
  const { documentId } = req.params;
  const db = getDb();

  const doc = db
    .prepare('SELECT * FROM verification_documents WHERE id = ?')
    .get(documentId);

  if (!doc) {
    return res.status(404).json({ success: false, error: 'Verification document not found.' });
  }

  const isOwnerProvider = req.user.role === ROLES.PROVIDER && doc.provider_id === req.user.id;
  const isAuthorizedAdmin =
    ADMIN_ROLES.includes(req.user.role) &&
    req.user.permissions.includes(PERMISSIONS.DOCUMENT_READ);

  if (!isOwnerProvider && !isAuthorizedAdmin) {
    return res.status(403).json({
      success: false,
      error: 'Unauthorized document access. Verification documents are private.',
      message: 'Unauthorized document access. Verification documents are private.',
      statusCode: 403,
    });
  }

  const filePath = path.resolve(PRIVATE_STORAGE_DIR, doc.storage_key);
  if (!filePath.startsWith(path.resolve(PRIVATE_STORAGE_DIR)) || !fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, error: 'Stored document file is missing.' });
  }

  if (isAuthorizedAdmin) {
    recordAuditLog({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'DOCUMENT_ACCESSED',
      targetType: 'VERIFICATION_DOCUMENT',
      targetId: doc.id,
      details: { application_id: doc.application_id, document_type: doc.document_type },
      ipAddress: req.ip,
    }, db);
  }

  res.setHeader('Content-Type', doc.mime_type);
  res.setHeader('Content-Disposition', `inline; filename="${doc.original_filename}"`);
  return res.sendFile(filePath);
});

// 4. Provider gets their own verification status
router.get(
  '/status',
  authenticate,
  authorizeRoles(ROLES.PROVIDER),
  (req, res) => {
    const db = getDb();
    const latest = db
      .prepare(`
        SELECT id, business_name, status, submitted_at, reviewed_at,
               rejection_reason, info_request_message, updated_at
        FROM verification_applications
        WHERE provider_id = ?
        ORDER BY submitted_at DESC
        LIMIT 1
      `)
      .get(req.user.id);

    if (!latest) {
      return res.status(200).json({
        success: true,
        status: 'NOT_SUBMITTED',
        application: null,
      });
    }

    const docCount = db
      .prepare('SELECT COUNT(*) AS count FROM verification_documents WHERE application_id = ?')
      .get(latest.id).count;

    return res.status(200).json({
      success: true,
      status: latest.status,
      application: {
        ...latest,
        document_count: docCount,
      },
    });
  }
);

// 5. Get pending applications (Authorized Admin)
router.get(
  '/pending',
  authenticate,
  authorizeRoles(...ADMIN_ROLES),
  requirePermission(PERMISSIONS.PROVIDER_READ),
  (req, res) => {
    const includeInfoRequested = req.query.includeInfoRequested === 'true';
    const statuses = includeInfoRequested
      ? `('PENDING', 'INFO_REQUESTED')`
      : `('PENDING')`;

    const db = getDb();
    const applications = db
      .prepare(`
        SELECT va.*, u.name AS provider_name, u.email AS provider_email,
               (SELECT COUNT(*) FROM verification_documents vd WHERE vd.application_id = va.id) AS document_count
        FROM verification_applications va
        JOIN users u ON u.id = va.provider_id
        WHERE va.status IN ${statuses}
        ORDER BY va.submitted_at ASC
      `)
      .all();

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  }
);

// 6. Get verification application details (Owner provider or authorized admin)
router.get('/applications/:applicationId', authenticate, (req, res) => {
  const { applicationId } = req.params;
  const db = getDb();
  const application = getApplicationWithRelations(db, applicationId);

  if (!application) {
    return res.status(404).json({ success: false, error: 'Verification application not found.' });
  }

  const isOwnerProvider = req.user.role === ROLES.PROVIDER && application.provider_id === req.user.id;
  const isAuthorizedAdmin =
    ADMIN_ROLES.includes(req.user.role) &&
    req.user.permissions.includes(PERMISSIONS.PROVIDER_READ);

  if (!isOwnerProvider && !isAuthorizedAdmin) {
    return res.status(403).json({
      success: false,
      error: 'You are not authorized to view this verification application.',
    });
  }

  return res.status(200).json({ success: true, application });
});

// 7. Get verification history for an application
router.get('/applications/:applicationId/history', authenticate, (req, res) => {
  const { applicationId } = req.params;
  const db = getDb();

  const application = db
    .prepare('SELECT id, provider_id, status FROM verification_applications WHERE id = ?')
    .get(applicationId);

  if (!application) {
    return res.status(404).json({ success: false, error: 'Verification application not found.' });
  }

  const isOwnerProvider = req.user.role === ROLES.PROVIDER && application.provider_id === req.user.id;
  const isAuthorizedAdmin =
    ADMIN_ROLES.includes(req.user.role) &&
    req.user.permissions.includes(PERMISSIONS.PROVIDER_READ);

  if (!isOwnerProvider && !isAuthorizedAdmin) {
    return res.status(403).json({
      success: false,
      error: 'You are not authorized to view this verification history.',
    });
  }

  const history = db
    .prepare(`
      SELECT vh.*, u.name AS performed_by_name
      FROM verification_history vh
      LEFT JOIN users u ON u.id = vh.performed_by
      WHERE vh.application_id = ?
      ORDER BY vh.created_at ASC
    `)
    .all(applicationId);

  return res.status(200).json({
    success: true,
    application_id: applicationId,
    current_status: application.status,
    history,
  });
});

// 8. Approve provider (Authorized Admin only; providers cannot approve themselves)
router.post(
  '/applications/:applicationId/approve',
  authenticate,
  authorizeRoles(...ADMIN_ROLES),
  requirePermission(PERMISSIONS.PROVIDER_VERIFY),
  (req, res) => {
    const { applicationId } = req.params;
    const { notes = 'Application verified and approved.' } = req.body || {};

    const db = getDb();
    const application = db
      .prepare('SELECT * FROM verification_applications WHERE id = ?')
      .get(applicationId);

    if (!application) {
      return res.status(404).json({ success: false, error: 'Verification application not found.' });
    }

    if (application.provider_id === req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Providers cannot approve their own verification application.',
      });
    }

    if (application.status === VERIFICATION_STATUSES.APPROVED) {
      return res.status(409).json({
        success: false,
        error: 'Application is already APPROVED.',
      });
    }

    const now = new Date().toISOString();
    db.prepare(`
      UPDATE verification_applications
      SET status = ?, reviewed_by = ?, reviewed_at = ?, rejection_reason = NULL, updated_at = ?
      WHERE id = ?
    `).run(VERIFICATION_STATUSES.APPROVED, req.user.id, now, now, applicationId);

    appendVerificationHistory(db, {
      applicationId,
      action: 'APPROVED',
      fromStatus: application.status,
      toStatus: VERIFICATION_STATUSES.APPROVED,
      performedBy: req.user.id,
      performedByRole: req.user.role,
      notes,
    });

    recordAuditLog({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'PROVIDER_APPROVED',
      targetType: 'VERIFICATION_APPLICATION',
      targetId: applicationId,
      details: { provider_id: application.provider_id, previous_status: application.status, notes },
      ipAddress: req.ip,
    }, db);

    const updated = getApplicationWithRelations(db, applicationId);
    return res.status(200).json({
      success: true,
      message: 'Provider verification approved.',
      status: updated.status,
      application: updated,
    });
  }
);

// 9. Reject provider with reason (Authorized Admin only)
router.post(
  '/applications/:applicationId/reject',
  authenticate,
  authorizeRoles(...ADMIN_ROLES),
  requirePermission(PERMISSIONS.PROVIDER_VERIFY),
  (req, res) => {
    const { applicationId } = req.params;
    const { reason } = req.body || {};

    if (!reason || !String(reason).trim()) {
      return res.status(400).json({
        success: false,
        error: 'A rejection reason is required.',
      });
    }

    const db = getDb();
    const application = db
      .prepare('SELECT * FROM verification_applications WHERE id = ?')
      .get(applicationId);

    if (!application) {
      return res.status(404).json({ success: false, error: 'Verification application not found.' });
    }

    if (application.provider_id === req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Providers cannot review their own verification application.',
      });
    }

    const now = new Date().toISOString();
    const trimmedReason = String(reason).trim();

    db.prepare(`
      UPDATE verification_applications
      SET status = ?, reviewed_by = ?, reviewed_at = ?, rejection_reason = ?, updated_at = ?
      WHERE id = ?
    `).run(VERIFICATION_STATUSES.REJECTED, req.user.id, now, trimmedReason, now, applicationId);

    appendVerificationHistory(db, {
      applicationId,
      action: 'REJECTED',
      fromStatus: application.status,
      toStatus: VERIFICATION_STATUSES.REJECTED,
      performedBy: req.user.id,
      performedByRole: req.user.role,
      notes: trimmedReason,
    });

    recordAuditLog({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'PROVIDER_REJECTED',
      targetType: 'VERIFICATION_APPLICATION',
      targetId: applicationId,
      details: { provider_id: application.provider_id, previous_status: application.status, reason: trimmedReason },
      ipAddress: req.ip,
    }, db);

    const updated = getApplicationWithRelations(db, applicationId);
    return res.status(200).json({
      success: true,
      message: 'Provider verification rejected.',
      status: updated.status,
      application: updated,
    });
  }
);

// 10. Request additional information (Authorized Admin only)
router.post(
  '/applications/:applicationId/request-info',
  authenticate,
  authorizeRoles(...ADMIN_ROLES),
  requirePermission(PERMISSIONS.PROVIDER_VERIFY),
  (req, res) => {
    const { applicationId } = req.params;
    const { message } = req.body || {};

    if (!message || !String(message).trim()) {
      return res.status(400).json({
        success: false,
        error: 'An info request message is required.',
      });
    }

    const db = getDb();
    const application = db
      .prepare('SELECT * FROM verification_applications WHERE id = ?')
      .get(applicationId);

    if (!application) {
      return res.status(404).json({ success: false, error: 'Verification application not found.' });
    }

    if (application.provider_id === req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Providers cannot review their own verification application.',
      });
    }

    const now = new Date().toISOString();
    const trimmedMessage = String(message).trim();

    db.prepare(`
      UPDATE verification_applications
      SET status = ?, reviewed_by = ?, reviewed_at = ?, info_request_message = ?, updated_at = ?
      WHERE id = ?
    `).run(VERIFICATION_STATUSES.INFO_REQUESTED, req.user.id, now, trimmedMessage, now, applicationId);

    appendVerificationHistory(db, {
      applicationId,
      action: 'INFO_REQUESTED',
      fromStatus: application.status,
      toStatus: VERIFICATION_STATUSES.INFO_REQUESTED,
      performedBy: req.user.id,
      performedByRole: req.user.role,
      notes: trimmedMessage,
    });

    recordAuditLog({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'PROVIDER_INFO_REQUESTED',
      targetType: 'VERIFICATION_APPLICATION',
      targetId: applicationId,
      details: { provider_id: application.provider_id, previous_status: application.status, message: trimmedMessage },
      ipAddress: req.ip,
    }, db);

    const updated = getApplicationWithRelations(db, applicationId);
    return res.status(200).json({
      success: true,
      message: 'Additional information requested from provider.',
      status: updated.status,
      application: updated,
    });
  }
);

// 11. Provider resubmits application after INFO_REQUESTED
router.post(
  '/applications/:applicationId/resubmit',
  authenticate,
  authorizeRoles(ROLES.PROVIDER),
  (req, res) => {
    const { applicationId } = req.params;
    const { notes = 'Additional information provided and resubmitted.' } = req.body || {};

    const db = getDb();
    const application = db
      .prepare('SELECT * FROM verification_applications WHERE id = ?')
      .get(applicationId);

    if (!application) {
      return res.status(404).json({ success: false, error: 'Verification application not found.' });
    }

    if (application.provider_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'You can only resubmit your own verification application.',
      });
    }

    if (application.status !== VERIFICATION_STATUSES.INFO_REQUESTED) {
      return res.status(409).json({
        success: false,
        error: 'Only applications with INFO_REQUESTED status can be resubmitted.',
      });
    }

    const now = new Date().toISOString();
    db.prepare(`
      UPDATE verification_applications
      SET status = ?, notes = ?, updated_at = ?
      WHERE id = ?
    `).run(VERIFICATION_STATUSES.PENDING, notes, now, applicationId);

    appendVerificationHistory(db, {
      applicationId,
      action: 'RESUBMITTED',
      fromStatus: VERIFICATION_STATUSES.INFO_REQUESTED,
      toStatus: VERIFICATION_STATUSES.PENDING,
      performedBy: req.user.id,
      performedByRole: req.user.role,
      notes,
    });

    const updated = getApplicationWithRelations(db, applicationId);
    return res.status(200).json({
      success: true,
      message: 'Application resubmitted for verification.',
      status: updated.status,
      application: updated,
    });
  }
);

export default router;
