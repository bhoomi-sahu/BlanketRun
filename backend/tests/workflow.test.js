import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const tmpDb = path.join(os.tmpdir(), `blanketrun-test-${Date.now()}.json`);
process.env.LOCAL_DATA_FILE = tmpDb;
process.env.DATA_PROVIDER = 'local';
process.env.JWT_SECRET = 'test-secret-key-for-node-test-32-bytes';

const { handler } = await import('../src/handlers/apiLambda.js');
const { repo } = await import('../src/repositories/index.js');
const { hashPassword } = await import('../src/utils/crypto.js');

async function invoke(method, urlPath, body = null, token = null) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await handler({
    httpMethod: method,
    path: urlPath,
    headers,
    body: body ? JSON.stringify(body) : null,
  });
  return {
    status: res.statusCode,
    data: res.body ? JSON.parse(res.body) : null,
  };
}

test('Complete BlanketRun End-to-End Workflow & Authorization', async (t) => {
  t.after(() => {
    if (fs.existsSync(tmpDb)) fs.unlinkSync(tmpDb);
  });

  // 1. Admin registration via public endpoint must be rejected
  const badAdmin = await invoke('POST', '/auth/register', {
    name: 'Bad Actor',
    email: 'bad@test.org',
    password: 'Password123!',
    role: 'admin',
    phone: '1234567890',
    address: 'Nowhere',
  });
  assert.equal(badAdmin.status, 400);

  // Seed legitimate admin in DB
  await repo.putUser({
    userId: 'usr_admin_test',
    name: 'Test Admin',
    email: 'admin@test.org',
    passwordHash: hashPassword('AdminPass123!'),
    role: 'admin',
    phone: '5550001111',
    address: 'HQ',
    createdAt: new Date().toISOString(),
  });

  const adminLogin = await invoke('POST', '/auth/login', {
    email: 'admin@test.org',
    password: 'AdminPass123!',
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  // Wrong password fails
  const badLogin = await invoke('POST', '/auth/login', {
    email: 'admin@test.org',
    password: 'WrongPassword',
  });
  assert.equal(badLogin.status, 401);

  // 2. Register Donor, NGO, and Volunteer
  const donorRes = await invoke('POST', '/auth/register', {
    name: 'Aarav Donor',
    email: 'donor@test.org',
    password: 'Password123!',
    role: 'donor',
    phone: '5551112222',
    address: '10 Pine St',
  });
  assert.equal(donorRes.status, 201);
  const donorToken = donorRes.data.token;

  const ngoRes = await invoke('POST', '/auth/register', {
    name: 'Shelter Coord',
    email: 'ngo@test.org',
    password: 'Password123!',
    role: 'ngo',
    phone: '5553334444',
    address: '20 Shelter Ave',
    ngoDetails: {
      organizationName: 'WarmHaven Shelter',
      description: 'Winter night shelter and blanket outreach',
      address: '20 Shelter Ave',
      contact: '5553334444',
    },
  });
  assert.equal(ngoRes.status, 201);
  assert.equal(ngoRes.data.ngo.verificationStatus, 'Pending Verification');
  const ngoToken = ngoRes.data.token;
  const ngoId = ngoRes.data.ngo.ngoId;

  const volRes = await invoke('POST', '/auth/register', {
    name: 'Maya Volunteer',
    email: 'vol@test.org',
    password: 'Password123!',
    role: 'volunteer',
    phone: '5556667777',
    address: '30 Rider Ln',
  });
  assert.equal(volRes.status, 201);
  const volToken = volRes.data.token;

  // Donor cannot access admin dashboard
  const donorAdminAttempt = await invoke('GET', '/admin/dashboard', null, donorToken);
  assert.equal(donorAdminAttempt.status, 403);

  // 3. Donor submits donation
  const createDon = await invoke(
    'POST',
    '/donations',
    {
      title: '10 Thermal Wool Blankets',
      category: 'Blankets',
      quantity: 10,
      condition: 'Like New',
      description: 'Freshly laundered heavy wool blankets',
      pickupAddress: '10 Pine St',
      deliveryMethod: 'pickup',
    },
    donorToken
  );
  assert.equal(createDon.status, 201);
  assert.equal(createDon.data.donation.status, 'Pending');
  const donationId = createDon.data.donation.donationId;

  // 4. Unverified NGO cannot accept donations
  const unverifiedAccept = await invoke(
    'PATCH',
    `/donations/${donationId}/status`,
    { status: 'Approved' },
    ngoToken
  );
  assert.equal(unverifiedAccept.status, 403);

  // 5. Admin verifies NGO
  const verifyRes = await invoke(
    'PATCH',
    `/admin/ngos/${ngoId}/verify`,
    { verificationStatus: 'Verified' },
    adminToken
  );
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.data.ngo.verificationStatus, 'Verified');

  // 6. Verified NGO creates need request & accepts donation
  const needRes = await invoke(
    'POST',
    '/ngos/requests',
    {
      category: 'Blankets',
      itemName: 'Thermal Wool Blankets',
      quantityRequired: 25,
      priority: 'Urgent',
      description: 'Urgent night shelter blankets',
    },
    ngoToken
  );
  assert.equal(needRes.status, 201);

  const acceptRes = await invoke(
    'PATCH',
    `/donations/${donationId}/status`,
    { status: 'Approved' },
    ngoToken
  );
  assert.equal(acceptRes.status, 200);
  assert.equal(acceptRes.data.donation.status, 'Approved');

  // 7. Volunteer views available tasks & claims pickup
  const tasksRes = await invoke('GET', '/volunteers/tasks', null, volToken);
  assert.equal(tasksRes.status, 200);
  assert.equal(tasksRes.data.availableTasks.length, 1);
  const taskId = tasksRes.data.availableTasks[0].taskId;

  const claimRes = await invoke('POST', `/volunteers/tasks/${taskId}/accept`, null, volToken);
  assert.equal(claimRes.status, 200);
  assert.equal(claimRes.data.task.status, 'Accepted');

  // 8. Invalid skip transition rejected
  const invalidSkip = await invoke(
    'PATCH',
    `/volunteers/tasks/${taskId}/status`,
    { status: 'Delivered' },
    volToken
  );
  assert.equal(invalidSkip.status, 400);

  // 9. Valid volunteer progression
  for (const status of ['Pickup Scheduled', 'Picked Up', 'Out for Delivery', 'Delivered']) {
    const stepRes = await invoke(
      'PATCH',
      `/volunteers/tasks/${taskId}/status`,
      { status },
      volToken
    );
    assert.equal(stepRes.status, 200);
    assert.equal(stepRes.data.task.status, status);
  }

  // 10. NGO confirms receipt -> Completed
  const completeRes = await invoke(
    'PATCH',
    `/donations/${donationId}/status`,
    { status: 'Completed' },
    ngoToken
  );
  assert.equal(completeRes.status, 200);
  assert.equal(completeRes.data.donation.status, 'Completed');

  // 11. Donor checks timeline & notifications
  const detailsRes = await invoke('GET', `/donations/${donationId}`, null, donorToken);
  assert.equal(detailsRes.status, 200);
  assert.ok(detailsRes.data.activities.length >= 6);

  const notifRes = await invoke('GET', '/notifications', null, donorToken);
  assert.equal(notifRes.status, 200);
  assert.ok(notifRes.data.notifications.length >= 3);

  // 12. Admin dashboard & analytics reflect real counts
  const dashRes = await invoke('GET', '/admin/dashboard', null, adminToken);
  assert.equal(dashRes.status, 200);
  assert.equal(dashRes.data.stats.totalDonations, 1);
  assert.equal(dashRes.data.stats.completedDonations, 1);
  assert.equal(dashRes.data.stats.totalUsers, 4);
});
