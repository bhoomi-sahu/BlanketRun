import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';

const EMPTY_DB = {
  users: [],
  ngos: [],
  donations: [],
  ngoRequests: [],
  volunteerTasks: [],
  donationActivity: [],
  notifications: [],
  contactInquiries: [],
};

function readDb() {
  try {
    if (!fs.existsSync(env.localDataFile)) {
      return structuredClone(EMPTY_DB);
    }
    const raw = fs.readFileSync(env.localDataFile, 'utf8');
    return { ...structuredClone(EMPTY_DB), ...JSON.parse(raw) };
  } catch {
    return structuredClone(EMPTY_DB);
  }
}

function writeDb(db) {
  const dir = path.dirname(env.localDataFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(env.localDataFile, JSON.stringify(db, null, 2), 'utf8');
}

function upsertByKey(list, item, keyName) {
  const idx = list.findIndex((entry) => entry[keyName] === item[keyName]);
  if (idx >= 0) {
    list[idx] = item;
  } else {
    list.push(item);
  }
  return item;
}

export const localStore = {
  mode: 'local-file-adapter',

  async getUserById(userId) {
    const db = readDb();
    return db.users.find((u) => u.userId === userId) || null;
  },

  async getUserByEmail(email) {
    const db = readDb();
    const norm = email.trim().toLowerCase();
    return db.users.find((u) => u.email.toLowerCase() === norm) || null;
  },

  async putUser(user) {
    const db = readDb();
    upsertByKey(db.users, user, 'userId');
    writeDb(db);
    return user;
  },

  async listUsers() {
    return readDb().users;
  },

  async getNgoById(ngoId) {
    return readDb().ngos.find((n) => n.ngoId === ngoId) || null;
  },

  async getNgoByUserId(userId) {
    return readDb().ngos.find((n) => n.userId === userId) || null;
  },

  async putNgo(ngo) {
    const db = readDb();
    upsertByKey(db.ngos, ngo, 'ngoId');
    writeDb(db);
    return ngo;
  },

  async listNgos() {
    return readDb().ngos;
  },

  async getDonationById(donationId) {
    return readDb().donations.find((d) => d.donationId === donationId) || null;
  },

  async putDonation(donation) {
    const db = readDb();
    upsertByKey(db.donations, donation, 'donationId');
    writeDb(db);
    return donation;
  },

  async listDonations() {
    return readDb().donations.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async listDonationsByDonor(donorId) {
    return readDb()
      .donations.filter((d) => d.donorId === donorId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getNgoRequestById(requestId) {
    return readDb().ngoRequests.find((r) => r.requestId === requestId) || null;
  },

  async putNgoRequest(reqItem) {
    const db = readDb();
    upsertByKey(db.ngoRequests, reqItem, 'requestId');
    writeDb(db);
    return reqItem;
  },

  async listNgoRequests() {
    return readDb().ngoRequests.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getVolunteerTaskById(taskId) {
    return readDb().volunteerTasks.find((t) => t.taskId === taskId) || null;
  },

  async getVolunteerTaskByDonationId(donationId) {
    return readDb().volunteerTasks.find((t) => t.donationId === donationId) || null;
  },

  async putVolunteerTask(task) {
    const db = readDb();
    upsertByKey(db.volunteerTasks, task, 'taskId');
    writeDb(db);
    return task;
  },

  async listVolunteerTasks() {
    return readDb().volunteerTasks.sort((a, b) => (b.scheduledAt || '').localeCompare(a.scheduledAt || ''));
  },

  async putActivity(activity) {
    const db = readDb();
    upsertByKey(db.donationActivity, activity, 'activityId');
    writeDb(db);
    return activity;
  },

  async listActivitiesByDonation(donationId) {
    return readDb()
      .donationActivity.filter((a) => a.donationId === donationId)
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  },

  async putNotification(notification) {
    const db = readDb();
    upsertByKey(db.notifications, notification, 'notificationId');
    writeDb(db);
    return notification;
  },

  async listNotificationsByUser(userId) {
    return readDb()
      .notifications.filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async markAllNotificationsRead(userId) {
    const db = readDb();
    db.notifications = db.notifications.map((n) =>
      n.userId === userId ? { ...n, isRead: true } : n
    );
    writeDb(db);
  },

  async putContactInquiry(inquiry) {
    const db = readDb();
    db.contactInquiries.push(inquiry);
    writeDb(db);
    return inquiry;
  },
};
