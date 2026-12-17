import { jsonResponse } from '../utils/response.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import * as adminService from '../services/adminService.js';

export async function handleAdminDashboard({ headers }) {
  const user = await requireAuth(headers);
  requireRole(user, ['admin']);
  const dashboard = await adminService.getAdminDashboard();
  return jsonResponse(200, dashboard);
}

export async function handleAdminUsers({ headers }) {
  const user = await requireAuth(headers);
  requireRole(user, ['admin']);
  const users = await adminService.listAllUsers();
  return jsonResponse(200, { users });
}

export async function handleAdminVerifyNgo({ headers, params, body }) {
  const user = await requireAuth(headers);
  requireRole(user, ['admin']);
  const ngo = await adminService.verifyNgo(user, params.id, body);
  return jsonResponse(200, { ngo });
}

export async function handleAdminDonations({ headers }) {
  const user = await requireAuth(headers);
  requireRole(user, ['admin']);
  const donations = await adminService.listAllDonationsAdmin();
  return jsonResponse(200, { donations });
}
