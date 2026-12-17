import { repo } from '../repositories/index.js';
import { generateId } from '../utils/crypto.js';
import { AppError } from '../utils/response.js';
import { VOLUNTEER_STATUS_TRANSITIONS } from '../utils/validators.js';
import { createNotification } from './notificationService.js';

const TASK_TO_DONATION_STATUS = {
  Accepted: 'Assigned',
  'Pickup Scheduled': 'Pickup Scheduled',
  'Picked Up': 'Picked Up',
  'Out for Delivery': 'Picked Up',
  Delivered: 'Delivered',
};

export async function listVolunteerDirectory() {
  const users = await repo.listUsers();
  return users
    .filter((u) => u.role === 'volunteer')
    .map(({ passwordHash, ...safe }) => safe);
}

export async function getVolunteerTasks(user) {
  if (user.role !== 'volunteer' && user.role !== 'admin') {
    throw new AppError(403, 'Only volunteers can view pickup tasks.');
  }
  const tasks = await repo.listVolunteerTasks();
  const availableTasks = tasks.filter((t) => t.status === 'Available' && !t.volunteerId);
  const myTasks = tasks.filter((t) => t.volunteerId === user.userId);
  return { availableTasks, myTasks };
}

export async function acceptVolunteerTask(user, taskId) {
  if (user.role !== 'volunteer') {
    throw new AppError(403, 'Only volunteer accounts can accept pickup tasks.');
  }
  const task = await repo.getVolunteerTaskById(taskId);
  if (!task) {
    throw new AppError(404, 'Pickup task not found.');
  }
  if (task.status !== 'Available' || task.volunteerId) {
    throw new AppError(400, 'This task has already been claimed.');
  }

  const now = new Date().toISOString();
  const updatedTask = {
    ...task,
    volunteerId: user.userId,
    status: 'Accepted',
    scheduledAt: now,
  };
  await repo.putVolunteerTask(updatedTask);

  const donation = await repo.getDonationById(task.donationId);
  if (donation && donation.status === 'Approved') {
    await repo.putDonation({
      ...donation,
      assignedVolunteerId: user.userId,
      status: 'Assigned',
      updatedAt: now,
    });
    await repo.putActivity({
      activityId: generateId('act'),
      donationId: donation.donationId,
      actorId: user.userId,
      action: `Pickup claimed by volunteer ${user.name}`,
      previousStatus: donation.status,
      newStatus: 'Assigned',
      note: 'Volunteer accepted pickup task',
      timestamp: now,
    });
    await createNotification({
      userId: donation.donorId,
      title: 'Volunteer Assigned',
      message: `${user.name} accepted pickup for "${donation.title}".`,
      donationId: donation.donationId,
    });
    if (task.ngoUserId) {
      await createNotification({
        userId: task.ngoUserId,
        title: 'Volunteer Claimed Task',
        message: `${user.name} will collect "${donation.title}".`,
        donationId: donation.donationId,
      });
    }
  }

  return updatedTask;
}

export async function updateVolunteerTaskStatus(user, taskId, body) {
  if (user.role !== 'volunteer' && user.role !== 'admin') {
    throw new AppError(403, 'Unauthorized to update task status.');
  }
  const task = await repo.getVolunteerTaskById(taskId);
  if (!task) {
    throw new AppError(404, 'Task not found.');
  }
  if (user.role === 'volunteer' && task.volunteerId !== user.userId) {
    throw new AppError(403, 'You can only update your own assigned tasks.');
  }

  const nextStatus = body?.status;
  const allowedNext = VOLUNTEER_STATUS_TRANSITIONS[task.status] || [];
  if (!allowedNext.includes(nextStatus)) {
    throw new AppError(
      400,
      `Invalid task transition from "${task.status}" to "${nextStatus}".`
    );
  }
  if (nextStatus === 'Completed') {
    throw new AppError(403, 'Receiving NGO confirms final completion after delivery.');
  }

  const now = new Date().toISOString();
  const updatedTask = {
    ...task,
    status: nextStatus,
  };
  await repo.putVolunteerTask(updatedTask);

  const donation = await repo.getDonationById(task.donationId);
  const mappedDonationStatus = TASK_TO_DONATION_STATUS[nextStatus];
  if (donation && mappedDonationStatus && donation.status !== mappedDonationStatus) {
    const prev = donation.status;
    await repo.putDonation({
      ...donation,
      status: mappedDonationStatus,
      updatedAt: now,
    });
    await repo.putActivity({
      activityId: generateId('act'),
      donationId: donation.donationId,
      actorId: user.userId,
      action: `Volunteer updated status to ${nextStatus}`,
      previousStatus: prev,
      newStatus: mappedDonationStatus,
      note: '',
      timestamp: now,
    });
    await createNotification({
      userId: donation.donorId,
      title: `Donation ${mappedDonationStatus}`,
      message: `Volunteer marked "${donation.title}" as ${nextStatus}.`,
      donationId: donation.donationId,
    });
    if (task.ngoUserId) {
      await createNotification({
        userId: task.ngoUserId,
        title: `Delivery Update: ${nextStatus}`,
        message: `"${donation.title}" is now ${nextStatus}.`,
        donationId: donation.donationId,
      });
    }
  }

  return updatedTask;
}
