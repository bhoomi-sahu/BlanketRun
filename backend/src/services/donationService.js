import { repo } from '../repositories/index.js';
import { saveDonationImage } from '../repositories/s3Storage.js';
import { generateId } from '../utils/crypto.js';
import { AppError } from '../utils/response.js';
import {
  DONATION_CATEGORIES,
  DONATION_STATUS_TRANSITIONS,
  requireNonEmptyString,
} from '../utils/validators.js';
import { createNotification } from './notificationService.js';

async function logActivity({ donationId, actorId, action, previousStatus, newStatus, note = '' }) {
  const activity = {
    activityId: generateId('act'),
    donationId,
    actorId,
    action,
    previousStatus,
    newStatus,
    note,
    timestamp: new Date().toISOString(),
  };
  await repo.putActivity(activity);
  return activity;
}

export async function createDonation(user, body) {
  if (user.role !== 'donor' && user.role !== 'admin') {
    throw new AppError(403, 'Only donors can create winter donations.');
  }

  const title = requireNonEmptyString(body?.title, 'Donation title', 3, 160);
  const category = body?.category;
  if (!DONATION_CATEGORIES.includes(category)) {
    throw new AppError(400, 'Invalid donation category.');
  }

  const quantity = Number(body?.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
    throw new AppError(400, 'Quantity must be an integer between 1 and 1000.');
  }

  const condition = requireNonEmptyString(body?.condition, 'Item condition', 2, 80);
  const description = requireNonEmptyString(body?.description, 'Description', 3, 1000);
  const pickupAddress = requireNonEmptyString(body?.pickupAddress, 'Pickup address', 3, 300);
  const deliveryMethod = ['pickup', 'dropoff'].includes(body?.deliveryMethod)
    ? body.deliveryMethod
    : 'pickup';

  let ngoId = body?.ngoId || null;
  let ngoName = null;
  if (ngoId) {
    const targetNgo = await repo.getNgoById(ngoId);
    if (!targetNgo || targetNgo.verificationStatus !== 'Verified') {
      throw new AppError(400, 'Selected NGO is not verified or does not exist.');
    }
    ngoName = targetNgo.organizationName;
  }

  const imageUrl = await saveDonationImage(body?.imageData || null);
  const now = new Date().toISOString();

  const donation = {
    donationId: generateId('don'),
    donorId: user.userId,
    donorName: user.name,
    ngoId,
    ngoName,
    title,
    category,
    description,
    quantity,
    condition,
    imageUrl,
    pickupAddress,
    deliveryMethod,
    status: 'Pending',
    assignedVolunteerId: null,
    createdAt: now,
    updatedAt: now,
  };

  await repo.putDonation(donation);
  await logActivity({
    donationId: donation.donationId,
    actorId: user.userId,
    action: 'Donation Submitted',
    previousStatus: null,
    newStatus: 'Pending',
    note: `${quantity}x ${category} pledged via ${deliveryMethod}`,
  });

  await createNotification({
    userId: user.userId,
    title: 'Donation Submitted',
    message: `Your donation "${title}" is Pending NGO review.`,
    donationId: donation.donationId,
  });

  return donation;
}

export async function listDonationsForUser(user) {
  const all = await repo.listDonations();
  if (user.role === 'admin') return all;
  if (user.role === 'donor') return all.filter((d) => d.donorId === user.userId);
  if (user.role === 'ngo') {
    const ngo = await repo.getNgoByUserId(user.userId);
    if (!ngo) return [];
    return all.filter(
      (d) => d.ngoId === ngo.ngoId || (d.status === 'Pending' && !d.ngoId)
    );
  }
  if (user.role === 'volunteer') {
    return all.filter(
      (d) => d.assignedVolunteerId === user.userId || d.status === 'Approved'
    );
  }
  return [];
}

export async function getDonationDetails(user, donationId) {
  const donation = await repo.getDonationById(donationId);
  if (!donation) {
    throw new AppError(404, 'Donation not found.');
  }

  let authorized = user.role === 'admin' || donation.donorId === user.userId;
  if (!authorized && user.role === 'ngo') {
    const ngo = await repo.getNgoByUserId(user.userId);
    if (ngo && (donation.ngoId === ngo.ngoId || (!donation.ngoId && donation.status === 'Pending'))) {
      authorized = true;
    }
  }
  if (!authorized && user.role === 'volunteer') {
    if (donation.assignedVolunteerId === user.userId || donation.status === 'Approved') {
      authorized = true;
    }
  }

  if (!authorized) {
    throw new AppError(403, 'You are not authorized to view this donation.');
  }

  const activities = await repo.listActivitiesByDonation(donationId);
  return { donation, activities };
}

export async function updateDonationDetails(user, donationId, body) {
  const donation = await repo.getDonationById(donationId);
  if (!donation) {
    throw new AppError(404, 'Donation not found.');
  }
  if (donation.donorId !== user.userId && user.role !== 'admin') {
    throw new AppError(403, 'Only the donor can edit this donation.');
  }
  if (donation.status !== 'Pending') {
    throw new AppError(400, 'Only Pending donations can be edited.');
  }

  const updated = {
    ...donation,
    title: body?.title ? requireNonEmptyString(body.title, 'Title', 3, 160) : donation.title,
    description: body?.description
      ? requireNonEmptyString(body.description, 'Description', 3, 1000)
      : donation.description,
    pickupAddress: body?.pickupAddress
      ? requireNonEmptyString(body.pickupAddress, 'Pickup address', 3, 300)
      : donation.pickupAddress,
    quantity: body?.quantity ? Number(body.quantity) : donation.quantity,
    updatedAt: new Date().toISOString(),
  };

  await repo.putDonation(updated);
  return updated;
}

export async function transitionDonationStatus(user, donationId, body) {
  const donation = await repo.getDonationById(donationId);
  if (!donation) {
    throw new AppError(404, 'Donation not found.');
  }

  const nextStatus = body?.status;
  const allowedNext = DONATION_STATUS_TRANSITIONS[donation.status] || [];
  if (!allowedNext.includes(nextStatus)) {
    throw new AppError(
      400,
      `Invalid status transition from "${donation.status}" to "${nextStatus}".`
    );
  }

  const now = new Date().toISOString();
  let updatedNgoId = donation.ngoId;
  let updatedNgoName = donation.ngoName;
  let updatedVolunteerId = donation.assignedVolunteerId;
  let actionLabel = `Status updated to ${nextStatus}`;

  if (user.role === 'donor') {
    if (donation.donorId !== user.userId || nextStatus !== 'Cancelled') {
      throw new AppError(403, 'Donors may only cancel their own Pending donations.');
    }
    actionLabel = 'Cancelled by Donor';
  } else if (user.role === 'ngo') {
    const ngo = await repo.getNgoByUserId(user.userId);
    if (!ngo) throw new AppError(404, 'NGO profile not found.');
    if (ngo.verificationStatus !== 'Verified') {
      throw new AppError(403, 'NGO must be verified by an admin before managing donations.');
    }
    if (donation.ngoId && donation.ngoId !== ngo.ngoId) {
      throw new AppError(403, 'This donation belongs to another NGO.');
    }

    if (nextStatus === 'Approved') {
      updatedNgoId = ngo.ngoId;
      updatedNgoName = ngo.organizationName;
      actionLabel = `Accepted by ${ngo.organizationName}`;

      // Create an Available VolunteerTask so volunteers can claim pickup
      const existingTask = await repo.getVolunteerTaskByDonationId(donation.donationId);
      if (!existingTask) {
        await repo.putVolunteerTask({
          taskId: generateId('tsk'),
          donationId: donation.donationId,
          donationTitle: donation.title,
          category: donation.category,
          quantity: donation.quantity,
          ngoId: ngo.ngoId,
          ngoUserId: ngo.userId,
          volunteerId: null,
          pickupAddress: donation.pickupAddress,
          deliveryAddress: ngo.address,
          status: 'Available',
          scheduledAt: now,
          completedAt: null,
        });
      }
    } else if (nextStatus === 'Cancelled') {
      updatedNgoId = ngo.ngoId;
      updatedNgoName = ngo.organizationName;
      actionLabel = `Declined by ${ngo.organizationName}`;
    } else if (nextStatus === 'Assigned') {
      const volunteerId = body?.assignedVolunteerId;
      if (!volunteerId) {
        throw new AppError(400, 'Volunteer ID is required for assignment.');
      }
      const volUser = await repo.getUserById(volunteerId);
      if (!volUser || volUser.role !== 'volunteer') {
        throw new AppError(400, 'Selected user is not a valid volunteer.');
      }
      updatedVolunteerId = volunteerId;
      actionLabel = `Assigned to volunteer ${volUser.name}`;

      let task = await repo.getVolunteerTaskByDonationId(donation.donationId);
      task = {
        ...(task || {
          taskId: generateId('tsk'),
          donationId: donation.donationId,
          donationTitle: donation.title,
          category: donation.category,
          quantity: donation.quantity,
          ngoId: ngo.ngoId,
          ngoUserId: ngo.userId,
          pickupAddress: donation.pickupAddress,
          deliveryAddress: ngo.address,
          scheduledAt: now,
          completedAt: null,
        }),
        volunteerId,
        status: 'Accepted',
      };
      await repo.putVolunteerTask(task);

      await createNotification({
        userId: volunteerId,
        title: 'Volunteer Task Assigned',
        message: `You have been assigned pickup for "${donation.title}".`,
        donationId: donation.donationId,
      });
    } else if (nextStatus === 'Completed') {
      actionLabel = `Receipt Confirmed by ${ngo.organizationName}`;
      const task = await repo.getVolunteerTaskByDonationId(donation.donationId);
      if (task) {
        await repo.putVolunteerTask({
          ...task,
          status: 'Completed',
          completedAt: now,
        });
      }
      if (donation.assignedVolunteerId) {
        await createNotification({
          userId: donation.assignedVolunteerId,
          title: 'Delivery Completed',
          message: `${ngo.organizationName} confirmed receipt of "${donation.title}".`,
          donationId: donation.donationId,
        });
      }
    } else {
      throw new AppError(403, `NGO cannot transition donation directly to ${nextStatus}.`);
    }
  } else if (user.role !== 'admin') {
    throw new AppError(403, 'Unauthorized status update.');
  }

  const updated = {
    ...donation,
    ngoId: updatedNgoId,
    ngoName: updatedNgoName,
    assignedVolunteerId: updatedVolunteerId,
    status: nextStatus,
    updatedAt: now,
  };

  await repo.putDonation(updated);
  await logActivity({
    donationId: donation.donationId,
    actorId: user.userId,
    action: actionLabel,
    previousStatus: donation.status,
    newStatus: nextStatus,
    note: body?.note || '',
  });

  await createNotification({
    userId: donation.donorId,
    title: `Donation ${nextStatus}`,
    message: `"${donation.title}" status changed from ${donation.status} to ${nextStatus}.`,
    donationId: donation.donationId,
  });

  return updated;
}
