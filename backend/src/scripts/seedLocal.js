import { repo } from '../repositories/index.js';
import { generateId, hashPassword } from '../utils/crypto.js';

async function seed() {
  const existingUsers = await repo.listUsers();
  if (existingUsers.length > 0) {
    console.log('[Seed] Database already contains users; skipping seed.');
    return;
  }

  const now = new Date().toISOString();
  const defaultPass = 'BlanketRun#2026';

  const adminUser = {
    userId: 'usr_seed_admin',
    name: 'Platform Admin',
    email: 'admin@blanketrun.local',
    passwordHash: hashPassword(defaultPass),
    role: 'admin',
    phone: '+1 555 010 0001',
    address: 'Central Operations Desk',
    createdAt: now,
  };

  const donorUser = {
    userId: 'usr_seed_donor',
    name: 'Aarav Donor',
    email: 'donor@blanketrun.local',
    passwordHash: hashPassword(defaultPass),
    role: 'donor',
    phone: '+1 555 010 0002',
    address: '14 Oakridge Lane, North District',
    createdAt: now,
  };

  const volunteerUser = {
    userId: 'usr_seed_volunteer',
    name: 'Maya Volunteer',
    email: 'volunteer@blanketrun.local',
    passwordHash: hashPassword(defaultPass),
    role: 'volunteer',
    phone: '+1 555 010 0003',
    address: '88 Riverfront Road, East Ward',
    createdAt: now,
  };

  const ngoUser1 = {
    userId: 'usr_seed_ngo1',
    name: 'Hearth Coordinator',
    email: 'ngo@blanketrun.local',
    passwordHash: hashPassword(defaultPass),
    role: 'ngo',
    phone: '+1 555 010 0004',
    address: '210 Station Road, North Shelter Hub',
    createdAt: now,
  };

  const ngoUser2 = {
    userId: 'usr_seed_ngo2',
    name: 'WinterCare Coordinator',
    email: 'pending-ngo@blanketrun.local',
    passwordHash: hashPassword(defaultPass),
    role: 'ngo',
    phone: '+1 555 010 0005',
    address: '55 Market Street, Central Ward',
    createdAt: now,
  };

  for (const u of [adminUser, donorUser, volunteerUser, ngoUser1, ngoUser2]) {
    await repo.putUser(u);
  }

  const ngo1 = {
    ngoId: 'ngo_seed_1',
    userId: ngoUser1.userId,
    organizationName: 'Hearth & Haven Shelter Network',
    description: 'Night shelter providing warm bedding, wool blankets, and winter coats.',
    address: '210 Station Road, North Shelter Hub',
    contact: '+1 555 010 0004',
    verificationStatus: 'Verified',
    createdAt: now,
  };

  const ngo2 = {
    ngoId: 'ngo_seed_2',
    userId: ngoUser2.userId,
    organizationName: 'WinterCare Youth Alliance',
    description: 'Community outreach distributing sweaters, socks, and winter shoes.',
    address: '55 Market Street, Central Ward',
    contact: '+1 555 010 0005',
    verificationStatus: 'Pending Verification',
    createdAt: now,
  };

  await repo.putNgo(ngo1);
  await repo.putNgo(ngo2);

  await repo.putNgoRequest({
    requestId: generateId('req'),
    ngoId: ngo1.ngoId,
    ngoName: ngo1.organizationName,
    category: 'Blankets',
    itemName: 'Heavy Wool & Fleece Blankets',
    quantityRequired: 50,
    quantityFulfilled: 12,
    priority: 'Urgent',
    description: 'Needed for 40+ night shelter beds ahead of the cold wave.',
    status: 'Partially Fulfilled',
    createdAt: now,
  });

  await repo.putNgoRequest({
    requestId: generateId('req'),
    ngoId: ngo1.ngoId,
    ngoName: ngo1.organizationName,
    category: 'Jackets',
    itemName: 'Insulated Adult Winter Jackets',
    quantityRequired: 30,
    quantityFulfilled: 0,
    priority: 'High',
    description: 'Medium, Large, and XL warm coats for outdoor commuters and unhoused neighbors.',
    status: 'Open',
    createdAt: now,
  });

  console.log('[Seed] Local development data seeded successfully.');
  console.log('Test credentials (password: BlanketRun#2026):');
  console.log('  Admin:     admin@blanketrun.local');
  console.log('  Donor:     donor@blanketrun.local');
  console.log('  NGO:       ngo@blanketrun.local (Verified)');
  console.log('  NGO2:      pending-ngo@blanketrun.local (Pending Verification)');
  console.log('  Volunteer: volunteer@blanketrun.local');
}

seed();
