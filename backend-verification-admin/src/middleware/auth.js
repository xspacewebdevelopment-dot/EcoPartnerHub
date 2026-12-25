import jwt from 'jsonwebtoken';
import { ACCOUNT_STATUSES, JWT_SECRET } from '../config/constants.js';
import { getDb } from '../db/database.js';
import { getEffectivePermissions } from '../services/permissionService.js';

function authError(res, statusCode, message) {
  return res.status(statusCode).json({
    success: false,
    error: message,
    message,
    statusCode,
  });
}

/**
 * Verifies the Bearer JWT, checks tokenVersion and accountStatus,
 * and attaches `req.user` with effective permissions (aligned with EcoPartnerHub auth-guard.ts).
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return authError(res, 401, 'Unauthorized: Access token is missing or malformed');
  }

  const token = authHeader.slice(7).trim();
  if (!token || token === 'null' || token === 'undefined') {
    return authError(res, 401, 'Unauthorized: Access token is missing or malformed');
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return authError(res, 401, 'Unauthorized: Invalid or expired token');
  }

  const userId = payload.userId || payload.sub;
  const db = getDb();
  const user = db
    .prepare('SELECT id, email, name, role, account_status, phone, token_version FROM users WHERE id = ?')
    .get(userId);

  if (!user) {
    return authError(res, 401, 'Unauthorized: User not found');
  }

  if (typeof payload.tokenVersion === 'number' && user.token_version !== payload.tokenVersion) {
    return authError(res, 401, 'Unauthorized: Session has expired or been revoked. Please log in again.');
  }

  if (user.account_status !== ACCOUNT_STATUSES.ACTIVE) {
    return authError(res, 403, `Forbidden: Account is ${user.account_status}. Access denied.`);
  }

  req.user = {
    ...user,
    permissions: getEffectivePermissions(user.id, user.role, db),
  };

  return next();
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return authError(res, 401, 'Unauthorized: Authentication required.');
    }
    if (!allowedRoles.includes(req.user.role)) {
      return authError(
        res,
        403,
        `Forbidden: Access denied. Required role: [${allowedRoles.join(', ')}], your role: ${req.user.role}`
      );
    }
    return next();
  };
}

export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user) {
      return authError(res, 401, 'Unauthorized: Authentication required.');
    }
    if (!req.user.permissions.includes(permission)) {
      return authError(res, 403, `Forbidden: Missing required permission: ${permission}`);
    }
    return next();
  };
}
