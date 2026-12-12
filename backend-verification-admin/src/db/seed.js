import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from './database.js';
import { ACCOUNT_STATUSES, ENQUIRY_STATUSES, ROLES, VERIFICATION_STATUSES } from '../config/constants.js';

export function seedDatabase(db = getDb()) {
  const existingUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existingUsers.count > 0) {
    return { seeded: false, message: 'Database already contains data.' };
  }

  const now = new Date().toISOString();
  const passwordHash = bcrypt.hashSync('Password123!', 10);

  const users = [
    {
      id: 'usr-super-admin-1',
      email: 'superadmin@ecohub.local',
      name: 'Aria Patel (Super Admin)',
      role: ROLES.SUPER_ADMIN,
      account_status: ACCOUNT_STATUSES.ACTIVE,
      phone: '+91-9876543200',
    },
    {
      id: 'usr-admin-1',
      email: 'admin@ecohub.local',
      name: 'Marcus Chen (Operations Admin)',
      role: ROLES.ADMIN,
      account_status: ACCOUNT_STATUSES.ACTIVE,
      phone: '+91-9876543201',
    },
    {
      id: 'usr-provider-1',
      email: 'provider1@ecohub.local',
      name: 'GreenCycle Solutions',
      role: ROLES.PROVIDER,
      account_status: ACCOUNT_STATUSES.ACTIVE,
      phone: '+91-9876543202',
    },
    {
      id: 'usr-provider-2',
      email: 'provider2@ecohub.local',
      name: 'Solaris Eco Repairs',
      role: ROLES.PROVIDER,
      account_status: ACCOUNT_STATUSES.ACTIVE,
      phone: '+91-9876543203',
    },
    {
      id: 'usr-customer-1',
      email: 'customer1@ecohub.local',
      name: 'Elena Rostova',
      role: ROLES.CUSTOMER,
      account_status: ACCOUNT_STATUSES.ACTIVE,
      phone: '+91-9876543204',
    },
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, account_status, phone, token_version, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
  `);

  for (const user of users) {
    insertUser.run(
      user.id,
      user.email,
      passwordHash,
      user.name,
      user.role,
      user.account_status,
      user.phone,
      now,
      now
    );
  }

  const appId = 'app-seed-1';
  db.prepare(`
    INSERT INTO verification_applications (
      id, provider_id, business_name, business_registration_no, service_category,
      address, notes, status, submitted_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    appId,
    'usr-provider-2',
    'Solaris Eco Repairs Pvt Ltd',
    'REG-SOL-2026-089',
    'MARKETPLACE_SETUP',
    '420 Greenway Blvd, Bengaluru',
    'Initial verification submission for solar maintenance services.',
    VERIFICATION_STATUSES.PENDING,
    now,
    now
  );

  db.prepare(`
    INSERT INTO verification_history (
      id, application_id, action, from_status, to_status, performed_by, performed_by_role, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    uuidv4(),
    appId,
    'SUBMITTED',
    null,
    VERIFICATION_STATUSES.PENDING,
    'usr-provider-2',
    ROLES.PROVIDER,
    'Application submitted for verification.',
    now
  );

  db.prepare(`
    INSERT INTO enquiries (
      id, customer_id, provider_id, subject, message, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'enq-seed-1',
    'usr-customer-1',
    'usr-provider-2',
    'Marketplace onboarding inquiry',
    'Looking for Amazon & Flipkart onboarding support this week.',
    ENQUIRY_STATUSES.OPEN,
    now,
    now
  );

  db.prepare(`
    INSERT INTO enquiries (
      id, customer_id, provider_id, subject, message, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'enq-seed-2',
    'usr-customer-1',
    'usr-provider-1',
    'Catalog listing delay',
    'Scheduled catalog audit was delayed; requesting status update.',
    ENQUIRY_STATUSES.IN_PROGRESS,
    now,
    now
  );

  return { seeded: true, message: 'Seed data inserted successfully.' };
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const result = seedDatabase();
  console.log(result.message);
}
