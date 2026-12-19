import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const tmpDb = path.join(os.tmpdir(), `blanketrun-matching-test-${Date.now()}.json`);
process.env.LOCAL_DATA_FILE = tmpDb;
process.env.DATA_PROVIDER = 'local';
process.env.JWT_SECRET = 'test-secret-key-for-matching-tests';

const { handler } = await import('../src/handlers/apiLambda.js');
const { repo } = await import('../src/repositories/index.js');
const { hashPassword } = await import('../src/utils/crypto.js');
const { scoreDonationMatch } = await import('../src/services/matchingService.js');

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

test('scoreDonationMatch unit scoring covers category mismatch, quantity shortage, location, and priority', () => {
  const ngo = {
    ngoId: 'ngo_1',
    address: '210 Station Road, North District',
  };

  // Category mismatch
  const mismatch = scoreDonationMatch(
    {
      donationId: 'd1',
      title: 'Winter Boots',
      category: 'Shoes',
      quantity: 10,
      condition: 'Like New',
      pickupAddress: '210 Station Road, North District',
      deliveryMethod: 'pickup',
      status: 'Pending',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      requestId: 'r1',
      itemName: 'Wool Blankets',
      category: 'Blankets',
      quantityRequired: 10,
      quantityFulfilled: 0,
      priority: 'Urgent',
      status: 'Open',
    },
    ngo
  );
  assert.equal(mismatch.scoreBreakdown.category.score, 0);
  assert.equal(mismatch.isCategoryCompatible, false);
  assert.ok(
    mismatch.incompatibleCriteria.some((msg) => msg.includes('Category mismatch'))
  );

  // Quantity shortage + shared area tokens + Urgent priority
  const shortage = scoreDonationMatch(
    {
      donationId: 'd2',
      title: '5 Wool Blankets',
      category: 'Blankets',
      quantity: 5,
      condition: 'Good Condition',
      pickupAddress: '44 Pine Ave, North District',
      deliveryMethod: 'pickup',
      status: 'Pending',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      requestId: 'r2',
      itemName: 'Heavy Blankets',
      category: 'Blankets',
      quantityRequired: 25,
      quantityFulfilled: 5, // 20 remaining
      priority: 'Urgent',
      status: 'Partially Fulfilled',
    },
    ngo
  );
  assert.equal(shortage.scoreBreakdown.category.score, 40);
  assert.equal(shortage.scoreBreakdown.quantity.score, 6); // round(25 * (5/20)) = 6
  assert.equal(shortage.scoreBreakdown.location.score, 15); // "north" + "district"
  assert.equal(shortage.scoreBreakdown.priority.score, 15); // Urgent
  assert.equal(shortage.matchScore, 76);
  assert.ok(
    shortage.incompatibleCriteria.some((msg) => msg.includes('Quantity shortage: 15 item(s)'))
  );

  // Standard priority + non-overlapping address
  const standardFar = scoreDonationMatch(
    {
      donationId: 'd3',
      title: '20 Wool Blankets',
      category: 'Blankets',
      quantity: 20,
      condition: 'New (Unused)',
      pickupAddress: '99 West Harbor Boulevard',
      deliveryMethod: 'dropoff',
      status: 'Pending',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      requestId: 'r3',
      itemName: 'Standard Blankets',
      category: 'Blankets',
      quantityRequired: 20,
      quantityFulfilled: 0,
      priority: 'Standard',
      status: 'Open',
    },
    ngo
  );
  assert.equal(standardFar.scoreBreakdown.category.score, 40);
  assert.equal(standardFar.scoreBreakdown.quantity.score, 25);
  assert.equal(standardFar.scoreBreakdown.location.score, 0);
  assert.equal(standardFar.scoreBreakdown.priority.score, 5);
  assert.equal(standardFar.matchScore, 70);
  assert.ok(
    standardFar.incompatibleCriteria.some((msg) => msg.includes('No shared area indicators'))
  );
});

test('GET /ngos/matches enforces authorization, filters ineligible records, and ranks matches', async (t) => {
  t.after(() => {
    if (fs.existsSync(tmpDb)) fs.unlinkSync(tmpDb);
  });

  // Unauthenticated blocked
  const unauth = await invoke('GET', '/ngos/matches');
  assert.equal(unauth.status, 401);

  // Register Donor, Volunteer, NGO 1, NGO 2, and seed Admin
  await repo.putUser({
    userId: 'usr_match_admin',
    name: 'Admin',
    email: 'admin@match.org',
    passwordHash: hashPassword('Password123!'),
    role: 'admin',
    phone: '5550000000',
    address: 'HQ',
    createdAt: new Date().toISOString(),
  });
  const adminLogin = await invoke('POST', '/auth/login', {
    email: 'admin@match.org',
    password: 'Password123!',
  });
  const adminToken = adminLogin.data.token;

  const donorRes = await invoke('POST', '/auth/register', {
    name: 'Donor One',
    email: 'donor@match.org',
    password: 'Password123!',
    role: 'donor',
    phone: '5551111111',
    address: 'North District Hub',
  });
  const donorToken = donorRes.data.token;

  const volRes = await invoke('POST', '/auth/register', {
    name: 'Vol One',
    email: 'vol@match.org',
    password: 'Password123!',
    role: 'volunteer',
    phone: '5552222222',
    address: 'East Ward',
  });
  const volToken = volRes.data.token;

  const ngo1Res = await invoke('POST', '/auth/register', {
    name: 'NGO One',
    email: 'ngo1@match.org',
    password: 'Password123!',
    role: 'ngo',
    phone: '5553333333',
    address: '210 Station Road, North District',
    ngoDetails: {
      organizationName: 'North Shelter',
      description: 'Blankets and coats',
      address: '210 Station Road, North District',
      contact: '5553333333',
    },
  });
  const ngo1Token = ngo1Res.data.token;
  const ngo1Id = ngo1Res.data.ngo.ngoId;

  const ngo2Res = await invoke('POST', '/auth/register', {
    name: 'NGO Two',
    email: 'ngo2@match.org',
    password: 'Password123!',
    role: 'ngo',
    phone: '5554444444',
    address: '99 South Bay',
    ngoDetails: {
      organizationName: 'South Shelter',
      description: 'Coats',
      address: '99 South Bay',
      contact: '5554444444',
    },
  });
  const ngo2Id = ngo2Res.data.ngo.ngoId;

  // Verify NGO 1 and NGO 2
  await invoke('PATCH', `/admin/ngos/${ngo1Id}/verify`, { verificationStatus: 'Verified' }, adminToken);
  await invoke('PATCH', `/admin/ngos/${ngo2Id}/verify`, { verificationStatus: 'Verified' }, adminToken);

  // Non-NGO roles receive 403
  assert.equal((await invoke('GET', '/ngos/matches', null, donorToken)).status, 403);
  assert.equal((await invoke('GET', '/ngos/matches', null, volToken)).status, 403);
  assert.equal((await invoke('GET', '/ngos/matches', null, adminToken)).status, 403);

  // Create NGO1 requests: 1 Urgent Blankets, 1 Standard Blankets, 1 Fulfilled Jackets
  await invoke(
    'POST',
    '/ngos/requests',
    {
      category: 'Blankets',
      itemName: 'Urgent Blankets',
      quantityRequired: 10,
      priority: 'Urgent',
      description: 'Needed immediately',
    },
    ngo1Token
  );

  await invoke(
    'POST',
    '/ngos/requests',
    {
      category: 'Blankets',
      itemName: 'Standard Blankets',
      quantityRequired: 10,
      priority: 'Standard',
      description: 'Reserve stock',
    },
    ngo1Token
  );

  const fulfilledReqRes = await invoke(
    'POST',
    '/ngos/requests',
    {
      category: 'Jackets',
      itemName: 'Fulfilled Jackets',
      quantityRequired: 5,
      priority: 'Urgent',
      description: 'Already fulfilled',
    },
    ngo1Token
  );
  await invoke(
    'PATCH',
    `/ngos/requests/${fulfilledReqRes.data.request.requestId}`,
    { status: 'Fulfilled', quantityFulfilled: 5 },
    ngo1Token
  );

  // Eligible Pending Blankets donation in same area
  const eligibleDon = await invoke(
    'POST',
    '/donations',
    {
      title: '10 Clean Wool Blankets',
      category: 'Blankets',
      quantity: 10,
      condition: 'Like New',
      description: 'Warm blankets',
      pickupAddress: '210 Station Road, North District',
      deliveryMethod: 'pickup',
    },
    donorToken
  );

  // Category-mismatched Pending Shoes donation
  await invoke(
    'POST',
    '/donations',
    {
      title: '8 Winter Boots',
      category: 'Shoes',
      quantity: 8,
      condition: 'Good Condition',
      description: 'Sturdy winter boots',
      pickupAddress: '210 Station Road, North District',
      deliveryMethod: 'pickup',
    },
    donorToken
  );

  // Unavailable (Cancelled) Blankets donation
  const cancelledDon = await invoke(
    'POST',
    '/donations',
    {
      title: 'Cancelled Blankets',
      category: 'Blankets',
      quantity: 10,
      condition: 'New (Unused)',
      description: 'Will be cancelled',
      pickupAddress: '210 Station Road, North District',
      deliveryMethod: 'pickup',
    },
    donorToken
  );
  await invoke(
    'PATCH',
    `/donations/${cancelledDon.data.donation.donationId}/status`,
    { status: 'Cancelled' },
    donorToken
  );

  // Donation directed exclusively to NGO 2 (must not appear for NGO 1)
  await invoke(
    'POST',
    '/donations',
    {
      title: 'Directed to NGO2 Blankets',
      category: 'Blankets',
      quantity: 10,
      condition: 'New (Unused)',
      description: 'For NGO 2 only',
      pickupAddress: '210 Station Road, North District',
      deliveryMethod: 'pickup',
      ngoId: ngo2Id,
    },
    donorToken
  );

  // Fetch matches as NGO 1
  const matchRes = await invoke('GET', '/ngos/matches', null, ngo1Token);
  assert.equal(matchRes.status, 200);
  const { summary, matches } = matchRes.data;

  // Only 2 open requests (Urgent Blankets, Standard Blankets; Fulfilled Jackets excluded)
  assert.equal(summary.openRequestsCount, 2);
  // Only 2 eligible Pending donations for NGO1 (Blankets + Shoes; Cancelled & NGO2-directed excluded)
  assert.equal(summary.eligibleDonationsCount, 2);
  // Shoes mismatched both open Blankets requests (2 excluded pairs)
  assert.equal(summary.excludedCategoryMismatches, 2);
  assert.equal(matches.length, 2);

  // Ranked highest first: Urgent Blankets (100) before Standard Blankets (90)
  assert.equal(matches[0].request.itemName, 'Urgent Blankets');
  assert.equal(matches[0].matchScore, 100);
  assert.equal(matches[1].request.itemName, 'Standard Blankets');
  assert.equal(matches[1].matchScore, 90);

  // Read-only guarantee: donation remains Pending after matching
  const donCheck = await invoke(
    'GET',
    `/donations/${eligibleDon.data.donation.donationId}`,
    null,
    ngo1Token
  );
  assert.equal(donCheck.data.donation.status, 'Pending');
});
