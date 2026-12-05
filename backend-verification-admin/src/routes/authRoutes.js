import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { ACCOUNT_STATUSES, JWT_EXPIRES_IN, JWT_SECRET, ROLES } from '../config/constants.js';
import { getDb } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';
import { getEffectivePermissions } from '../services/permissionService.js';

const router = express.Router();

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email and password are required.',
      message: 'Email and password are required.',
    });
  }

  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({
      success: false,
      error: 'Invalid email or password.',
      message: 'Invalid email or password.',
    });
  }

  if (user.account_status !== ACCOUNT_STATUSES.ACTIVE) {
    return res.status(403).json({
      success: false,
      error: `Account is ${user.account_status}. Please contact platform operations.`,
      message: `Account is ${user.account_status}. Please contact platform operations.`,
    });
  }

  const permissions = getEffectivePermissions(user.id, user.role, db);
  const token = jwt.sign(
    {
      userId: user.id,
      sub: user.id,
      role: user.role,
      email: user.email,
      tokenVersion: user.token_version,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return res.status(200).json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      accountStatus: user.account_status,
      permissions,
    },
  });
});

router.post('/register', (req, res) => {
  const { email, password, name, role = ROLES.CUSTOMER, phone = null } = req.body || {};

  if (!email || !password || !name) {
    return res.status(400).json({
      success: false,
      error: 'email, password, and name are required.',
      message: 'email, password, and name are required.',
    });
  }

  if (![ROLES.CUSTOMER, ROLES.PROVIDER].includes(role)) {
    return res.status(403).json({
      success: false,
      error: 'Self-registration is only permitted for CUSTOMER or PROVIDER roles.',
      message: 'Self-registration is only permitted for CUSTOMER or PROVIDER roles.',
    });
  }

  const db = getDb();
  const normalizedEmail = email.toLowerCase().trim();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({
      success: false,
      error: 'Email is already registered.',
      message: 'Email is already registered.',
    });
  }

  const id = `usr-${uuidv4()}`;
  const now = new Date().toISOString();
  const passwordHash = bcrypt.hashSync(password, 10);

  db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, account_status, phone, token_version, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
  `).run(id, normalizedEmail, passwordHash, name.trim(), role, ACCOUNT_STATUSES.ACTIVE, phone, now, now);

  const token = jwt.sign(
    { userId: id, sub: id, role, email: normalizedEmail, tokenVersion: 0 },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return res.status(201).json({
    success: true,
    token,
    user: {
      id,
      email: normalizedEmail,
      name: name.trim(),
      role,
      accountStatus: ACCOUNT_STATUSES.ACTIVE,
      permissions: [],
    },
  });
});

router.get('/me', authenticate, (req, res) => {
  return res.status(200).json({ success: true, user: req.user });
});

export default router;
