import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';

/**
 * Records a sensitive action in the audit_logs table.
 */
export function recordAuditLog({
  actorId,
  actorRole,
  action,
  targetType,
  targetId,
  details = null,
  ipAddress = null,
}, db = getDb()) {
  const id = uuidv4();
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO audit_logs (id, actor_id, actor_role, action, target_type, target_id, details_json, ip_address, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    actorId,
    actorRole,
    action,
    targetType,
    targetId,
    details ? JSON.stringify(details) : null,
    ipAddress,
    createdAt
  );

  return { id, createdAt };
}
