import { jsonResponse } from '../utils/response.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { repo } from '../repositories/index.js';
import { generateId } from '../utils/crypto.js';
import { requireNonEmptyString, validateEmail } from '../utils/validators.js';
import { AppError } from '../utils/response.js';
import * as notificationService from '../services/notificationService.js';

export async function handleHealth() {
  return jsonResponse(200, {
    ok: true,
    service: 'blanketrun-api',
    storageMode: repo.mode,
    timestamp: new Date().toISOString(),
  });
}

export async function handlePublicOverview() {
  const [donations, ngos, users] = await Promise.all([
    repo.listDonations(),
    repo.listNgos(),
    repo.listUsers(),
  ]);
  const totalItems = donations.reduce((sum, d) => sum + Number(d.quantity || 0), 0);
  return jsonResponse(200, {
    stats: {
      totalDonations: donations.length,
      totalItems,
      totalNgos: ngos.length,
      totalVolunteers: users.filter((u) => u.role === 'volunteer').length,
    },
  });
}

export async function handlePublicContact({ body }) {
  const name = requireNonEmptyString(body?.name, 'Name', 2, 120);
  if (!validateEmail(body?.email)) {
    throw new AppError(400, 'Please enter a valid email address.');
  }
  const message = requireNonEmptyString(body?.message, 'Message', 5, 1500);
  const inquiry = {
    inquiryId: generateId('inq'),
    name,
    email: body.email.trim().toLowerCase(),
    topic: body?.topic || 'General Inquiry',
    message,
    createdAt: new Date().toISOString(),
  };
  await repo.putContactInquiry(inquiry);
  return jsonResponse(201, { inquiry });
}

export async function handleListNotifications({ headers }) {
  const user = await requireAuth(headers);
  const notifications = await notificationService.getUserNotifications(user.userId);
  return jsonResponse(200, { notifications });
}

export async function handleMarkAllRead({ headers }) {
  const user = await requireAuth(headers);
  await notificationService.markAllRead(user.userId);
  return jsonResponse(200, { ok: true });
}
