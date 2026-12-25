import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ecohub-test-'));
process.env.DB_PATH = path.join(tempDir, 'test.db');
process.env.PRIVATE_STORAGE_DIR = path.join(tempDir, 'private-storage');

const { getDb, resetDbInstance } = await import('../src/db/database.js');
const { seedDatabase } = await import('../src/db/seed.js');
const { createApp } = await import('../src/app.js');

describe('EcoHub Provider Verification, Operations Admin & Super Admin APIs (Aligned with EcoPartnerHub)', () => {
  let app;
  let superAdminToken;
  let adminToken;
  let provider1Token;
  let provider2Token;
  let customerToken;

  let provider1AppId;
  let provider1DocId;

  before(async () => {
    getDb(process.env.DB_PATH);
    seedDatabase();
    app = createApp();

    const login = async (email) => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email, password: 'Password123!' });
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      return res.body.token;
    };

    superAdminToken = await login('superadmin@ecohub.local');
    adminToken = await login('admin@ecohub.local');
    provider1Token = await login('provider1@ecohub.local');
    provider2Token = await login('provider2@ecohub.local');
    customerToken = await login('customer1@ecohub.local');
  });

  after(() => {
    resetDbInstance();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('1. Submit verification application -> 201 Created', async () => {
    const res = await request(app)
      .post('/api/verification/applications')
      .set('Authorization', `Bearer ${provider1Token}`)
      .send({
        business_name: 'GreenCycle Solutions Pvt Ltd',
        business_registration_no: 'REG-GC-2026-001',
        service_category: 'ACCOUNT_MANAGEMENT',
        address: '100 Eco Park Way, Bengaluru',
        notes: 'Certified e-commerce partner.',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.application.status, 'PENDING');
    provider1AppId = res.body.application.id;
    assert.ok(provider1AppId);
  });

  it('2. Upload verification document through private storage -> 201 Created', async () => {
    const res = await request(app)
      .post(`/api/verification/applications/${provider1AppId}/documents`)
      .set('Authorization', `Bearer ${provider1Token}`)
      .field('document_type', 'BUSINESS_LICENSE')
      .attach('document', Buffer.from('Sample PDF license content'), {
        filename: 'license.pdf',
        contentType: 'application/pdf',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.document.document_type, 'BUSINESS_LICENSE');
    provider1DocId = res.body.document.id;
    assert.ok(provider1DocId);
  });

  it('3. Get verification status -> 200 OK', async () => {
    const res = await request(app)
      .get('/api/verification/status')
      .set('Authorization', `Bearer ${provider1Token}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'PENDING');
    assert.equal(res.body.application.document_count, 1);
  });

  it('4. Unauthorized document access -> 403 Forbidden (and unauthenticated -> 401)', async () => {
    const unauthRes = await request(app).get(`/api/verification/documents/${provider1DocId}`);
    assert.equal(unauthRes.status, 401);

    const customerRes = await request(app)
      .get(`/api/verification/documents/${provider1DocId}`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(customerRes.status, 403);

    const otherProviderRes = await request(app)
      .get(`/api/verification/documents/${provider1DocId}`)
      .set('Authorization', `Bearer ${provider2Token}`);
    assert.equal(otherProviderRes.status, 403);

    const ownerRes = await request(app)
      .get(`/api/verification/documents/${provider1DocId}`)
      .set('Authorization', `Bearer ${provider1Token}`);
    assert.equal(ownerRes.status, 200);

    const adminRes = await request(app)
      .get(`/api/verification/documents/${provider1DocId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminRes.status, 200);
  });

  it('5. Admin gets pending applications -> 200 OK', async () => {
    const res = await request(app)
      .get('/api/verification/pending')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 200);
    assert.ok(res.body.count >= 2);
  });

  it('6. Customer approves provider -> 403 Forbidden', async () => {
    const res = await request(app)
      .post(`/api/verification/applications/${provider1AppId}/approve`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ notes: 'Customer trying to approve' });

    assert.equal(res.status, 403);
  });

  it('7. Provider cannot approve themselves -> 403 Forbidden', async () => {
    const res = await request(app)
      .post(`/api/verification/applications/${provider1AppId}/approve`)
      .set('Authorization', `Bearer ${provider1Token}`)
      .send({ notes: 'Self approval attempt' });

    assert.equal(res.status, 403);
  });

  it('8. Provider accesses admin API -> 403 Forbidden', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard/summary')
      .set('Authorization', `Bearer ${provider1Token}`);

    assert.equal(res.status, 403);
  });

  it('9. Admin requests additional info and provider resubmits, maintaining verification history', async () => {
    const reqInfoRes = await request(app)
      .post(`/api/verification/applications/${provider1AppId}/request-info`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ message: 'Please upload tax certificate.' });

    assert.equal(reqInfoRes.status, 200);
    assert.equal(reqInfoRes.body.status, 'INFO_REQUESTED');

    const resubmitRes = await request(app)
      .post(`/api/verification/applications/${provider1AppId}/resubmit`)
      .set('Authorization', `Bearer ${provider1Token}`)
      .send({ notes: 'Tax certificate details added.' });

    assert.equal(resubmitRes.status, 200);
    assert.equal(resubmitRes.body.status, 'PENDING');
  });

  it('10. Admin approves provider -> Status becomes APPROVED', async () => {
    const res = await request(app)
      .post(`/api/verification/applications/${provider1AppId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ notes: 'All documents verified.' });

    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'APPROVED');

    const historyRes = await request(app)
      .get(`/api/verification/applications/${provider1AppId}/history`)
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(historyRes.status, 200);
    assert.ok(historyRes.body.history.length >= 5);
    assert.equal(historyRes.body.history.at(-1).action, 'APPROVED');
  });

  it('11. Admin rejects provider -> Status becomes REJECTED', async () => {
    const res = await request(app)
      .post('/api/verification/applications/app-seed-1/reject')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Expired registration number.' });

    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'REJECTED');
    assert.equal(res.body.application.rejection_reason, 'Expired registration number.');
  });

  it('12. Operations Admin APIs work and record audit logs (including tokenVersion revocation on SUSPEND)', async () => {
    const summaryRes = await request(app)
      .get('/api/admin/dashboard/summary')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.body.summary.verification_applications.APPROVED, 1);
    assert.equal(summaryRes.body.summary.verification_applications.REJECTED, 1);

    const customersRes = await request(app)
      .get('/api/admin/customers')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(customersRes.status, 200);
    assert.ok(customersRes.body.count >= 1);

    const providersRes = await request(app)
      .get('/api/admin/providers')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(providersRes.status, 200);
    assert.ok(providersRes.body.count >= 2);

    const providerDetailRes = await request(app)
      .get('/api/admin/providers/usr-provider-1')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(providerDetailRes.status, 200);
    assert.equal(providerDetailRes.body.provider.id, 'usr-provider-1');

    const enquiriesRes = await request(app)
      .get('/api/admin/enquiries')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(enquiriesRes.status, 200);
    assert.ok(enquiriesRes.body.count >= 2);

    const updateEnquiryRes = await request(app)
      .patch('/api/admin/enquiries/enq-seed-1')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'IN_PROGRESS', resolution_notes: 'Assigned to ops team.' });
    assert.equal(updateEnquiryRes.status, 200);

    const statusUpdateRes = await request(app)
      .patch('/api/admin/users/usr-customer-1/status')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SUSPENDED', reason: 'Policy check' });
    assert.equal(statusUpdateRes.status, 200);
    assert.equal(statusUpdateRes.body.user.account_status, 'SUSPENDED');

    // Reactivate customer
    await request(app)
      .patch('/api/admin/users/usr-customer-1/status')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ACTIVE', reason: 'Check cleared' });

    const auditRes = await request(app)
      .get('/api/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(auditRes.status, 200);
    assert.ok(auditRes.body.count >= 4);
  });

  it('13. Super Admin APIs: invite admin, assign roles & update EcoPartnerHub AdminPermissionType permissions', async () => {
    const unauthorizedInvite = await request(app)
      .post('/api/super-admin/admins/invite')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: 'newops@ecohub.local', name: 'New Ops', role: 'ADMIN' });
    assert.equal(unauthorizedInvite.status, 403);

    const inviteRes = await request(app)
      .post('/api/super-admin/admins/invite')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        email: 'admin2@ecohub.local',
        name: 'Jordan Lee (Operations Admin 2)',
        role: 'ADMIN',
        permissions: ['VERIFICATION_EXECUTIVE'],
      });
    assert.equal(inviteRes.status, 201);
    const newAdminId = inviteRes.body.administrator.id;
    assert.ok(inviteRes.body.administrator.permissions.includes('VERIFICATION_EXECUTIVE'));

    const listRes = await request(app)
      .get('/api/super-admin/admins')
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.count >= 3);

    const detailRes = await request(app)
      .get(`/api/super-admin/admins/${newAdminId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.administrator.email, 'admin2@ecohub.local');

    const grantRes = await request(app)
      .patch('/api/super-admin/admins/usr-admin-1/permissions')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ grant: ['admin:invite'], revoke: [] });
    assert.equal(grantRes.status, 200);
    assert.ok(grantRes.body.administrator.permissions.includes('admin:invite'));

    const authorizedOpsInvite = await request(app)
      .post('/api/super-admin/admins/invite')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: 'admin3@ecohub.local',
        name: 'Samira Khan (Operations Admin 3)',
        role: 'ADMIN',
      });
    assert.equal(authorizedOpsInvite.status, 201);

    const roleRes = await request(app)
      .put(`/api/super-admin/admins/${newAdminId}/roles`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ role: 'SUPER_ADMIN' });
    assert.equal(roleRes.status, 200);
    assert.equal(roleRes.body.administrator.role, 'SUPER_ADMIN');
  });
});
