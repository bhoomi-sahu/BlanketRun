import { repo } from '../repositories/index.js';
import { generateId } from '../utils/crypto.js';

export async function createNotification({ userId, title, message, donationId = null }) {
  if (!userId) return null;
  const item = {
    notificationId: generateId('notif'),
    userId,
    title,
    message,
    donationId,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  return repo.putNotification(item);
}

export async function getUserNotifications(userId) {
  return repo.listNotificationsByUser(userId);
}

export async function markAllRead(userId) {
  await repo.markAllNotificationsRead(userId);
}
