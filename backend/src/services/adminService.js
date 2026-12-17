import { repo } from '../repositories/index.js';
import { AppError } from '../utils/response.js';
import { sanitizeUser } from './authService.js';
import { createNotification } from './notificationService.js';

export async function getAdminDashboard() {
  const [users, ngos, donations, requests, tasks] = await Promise.all([
    repo.listUsers(),
    repo.listNgos(),
    repo.listDonations(),
    repo.listNgoRequests(),
    repo.listVolunteerTasks(),
  ]);

  const totalUsers = users.length;
  const totalDonors = users.filter((u) => u.role === 'donor').length;
  const totalNgos = ngos.length;
  const totalVolunteers = users.filter((u) => u.role === 'volunteer').length;
  const totalDonations = donations.length;
  const pendingDonations = donations.filter((d) => d.status === 'Pending').length;
  const completedDonations = donations.filter((d) => d.status === 'Completed').length;
  const activeDeliveries = tasks.filter(
    (t) => !['Completed', 'Available'].includes(t.status)
  ).length;

  const pendingNgos = ngos.filter((n) => n.verificationStatus === 'Pending Verification');

  // Recharts Analytics Aggregations
  const categoryCounts = {};
  const statusCounts = {};
  const monthCounts = {};

  for (const d of donations) {
    categoryCounts[d.category] = (categoryCounts[d.category] || 0) + 1;
    statusCounts[d.status] = (statusCounts[d.status] || 0) + 1;
    const monthKey = (d.createdAt || '').slice(0, 7) || 'Unknown';
    monthCounts[monthKey] = (monthCounts[monthKey] || 0) + 1;
  }

  const byCategory = Object.entries(categoryCounts).map(([category, count]) => ({
    category,
    count,
  }));

  const byStatus = Object.entries(statusCounts).map(([status, count]) => ({
    status,
    count,
  }));

  const monthlyDonations = Object.entries(monthCounts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));

  const ngoMap = new Map(ngos.map((n) => [n.ngoId, n.organizationName]));
  const fulfillmentMap = {};
  for (const r of requests) {
    const name = ngoMap.get(r.ngoId) || r.ngoName || r.ngoId;
    if (!fulfillmentMap[name]) {
      fulfillmentMap[name] = { ngoName: name, required: 0, fulfilled: 0 };
    }
    fulfillmentMap[name].required += Number(r.quantityRequired || 0);
    fulfillmentMap[name].fulfilled += Number(r.quantityFulfilled || 0);
  }
  const ngoFulfillment = Object.values(fulfillmentMap);

  const userMap = new Map(users.map((u) => [u.userId, u.name]));
  const volCounts = {};
  for (const t of tasks) {
    if (!t.volunteerId) continue;
    const vName = userMap.get(t.volunteerId) || t.volunteerId;
    volCounts[vName] = (volCounts[vName] || 0) + 1;
  }
  const volunteerActivity = Object.entries(volCounts).map(([volunteerName, count]) => ({
    volunteerName,
    tasks: count,
  }));

  return {
    stats: {
      totalUsers,
      totalDonors,
      totalNgos,
      totalVolunteers,
      totalDonations,
      pendingDonations,
      completedDonations,
      activeDeliveries,
    },
    pendingNgos,
    tasks,
    analytics: {
      byCategory,
      byStatus,
      monthlyDonations,
      ngoFulfillment,
      volunteerActivity,
    },
  };
}

export async function listAllUsers() {
  const users = await repo.listUsers();
  return users.map(sanitizeUser);
}

export async function verifyNgo(adminUser, ngoId, body) {
  const ngo = await repo.getNgoById(ngoId);
  if (!ngo) {
    throw new AppError(404, 'NGO not found.');
  }

  const verificationStatus = body?.verificationStatus;
  if (!['Verified', 'Rejected', 'Pending Verification'].includes(verificationStatus)) {
    throw new AppError(400, 'Invalid verification status.');
  }

  const updated = {
    ...ngo,
    verificationStatus,
    verifiedBy: adminUser.userId,
    verifiedAt: new Date().toISOString(),
  };

  await repo.putNgo(updated);
  await createNotification({
    userId: ngo.userId,
    title: `NGO ${verificationStatus}`,
    message: `Your organization "${ngo.organizationName}" status is now ${verificationStatus}.`,
  });

  return updated;
}

export async function listAllDonationsAdmin() {
  return repo.listDonations();
}
