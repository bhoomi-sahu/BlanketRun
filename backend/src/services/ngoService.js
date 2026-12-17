import { repo } from '../repositories/index.js';
import { generateId } from '../utils/crypto.js';
import { AppError } from '../utils/response.js';
import { DONATION_CATEGORIES, requireNonEmptyString } from '../utils/validators.js';

export async function registerNgoProfile(user, body) {
  if (user.role !== 'ngo') {
    throw new AppError(403, 'Only NGO accounts can register an NGO profile.');
  }
  const existing = await repo.getNgoByUserId(user.userId);
  if (existing) {
    throw new AppError(409, 'NGO profile already exists for this account.');
  }

  const organizationName = requireNonEmptyString(body?.organizationName, 'Organization name', 2, 160);
  const description = requireNonEmptyString(body?.description, 'Description', 5, 600);
  const address = requireNonEmptyString(body?.address || user.address, 'Address', 3, 250);
  const contact = requireNonEmptyString(body?.contact || user.phone, 'Contact', 5, 40);

  const ngo = {
    ngoId: generateId('ngo'),
    userId: user.userId,
    organizationName,
    description,
    address,
    contact,
    verificationStatus: 'Pending Verification',
    createdAt: new Date().toISOString(),
  };

  await repo.putNgo(ngo);
  return ngo;
}

export async function listAllNgos() {
  const [ngos, requests] = await Promise.all([repo.listNgos(), repo.listNgoRequests()]);
  return ngos.map((ngo) => {
    const ngoReqs = requests.filter((r) => r.ngoId === ngo.ngoId && r.status !== 'Fulfilled');
    return {
      ...ngo,
      openRequestsCount: ngoReqs.length,
    };
  });
}

export async function getNgoDetails(ngoId) {
  const ngo = await repo.getNgoById(ngoId);
  if (!ngo) {
    throw new AppError(404, 'NGO not found.');
  }
  const requests = (await repo.listNgoRequests()).filter((r) => r.ngoId === ngoId);
  return { ngo, requests };
}

export async function createNeedRequest(user, body) {
  if (user.role !== 'ngo') {
    throw new AppError(403, 'Only NGO accounts can create winter need requests.');
  }
  const ngo = await repo.getNgoByUserId(user.userId);
  if (!ngo) {
    throw new AppError(404, 'NGO profile not found.');
  }

  const category = body?.category;
  if (!DONATION_CATEGORIES.includes(category)) {
    throw new AppError(400, 'Invalid donation category.');
  }

  const itemName = requireNonEmptyString(body?.itemName, 'Item name', 2, 160);
  const description = requireNonEmptyString(body?.description, 'Description', 5, 600);
  const quantityRequired = Number(body?.quantityRequired);
  if (!Number.isInteger(quantityRequired) || quantityRequired < 1 || quantityRequired > 5000) {
    throw new AppError(400, 'Quantity required must be an integer between 1 and 5000.');
  }

  const priority = ['Urgent', 'High', 'Standard'].includes(body?.priority)
    ? body.priority
    : 'High';

  const requestItem = {
    requestId: generateId('req'),
    ngoId: ngo.ngoId,
    ngoName: ngo.organizationName,
    category,
    itemName,
    quantityRequired,
    quantityFulfilled: 0,
    priority,
    description,
    status: 'Open',
    createdAt: new Date().toISOString(),
  };

  await repo.putNgoRequest(requestItem);
  return requestItem;
}

export async function listNeedRequests({ user = null, mine = false }) {
  const requests = await repo.listNgoRequests();
  if (mine && user?.role === 'ngo') {
    const ngo = await repo.getNgoByUserId(user.userId);
    if (!ngo) return [];
    return requests.filter((r) => r.ngoId === ngo.ngoId);
  }
  return requests;
}

export async function updateNeedRequest(user, requestId, body) {
  if (user.role !== 'ngo' && user.role !== 'admin') {
    throw new AppError(403, 'Unauthorized to update supply requests.');
  }
  const existing = await repo.getNgoRequestById(requestId);
  if (!existing) {
    throw new AppError(404, 'Need request not found.');
  }

  if (user.role === 'ngo') {
    const ngo = await repo.getNgoByUserId(user.userId);
    if (!ngo || ngo.ngoId !== existing.ngoId) {
      throw new AppError(403, 'You can only update your own NGO requests.');
    }
  }

  const allowedStatuses = ['Open', 'Partially Fulfilled', 'Fulfilled'];
  const nextStatus = body?.status || existing.status;
  if (!allowedStatuses.includes(nextStatus)) {
    throw new AppError(400, 'Invalid request status.');
  }

  const quantityFulfilled =
    body?.quantityFulfilled !== undefined
      ? Math.max(0, Number(body.quantityFulfilled))
      : existing.quantityFulfilled;

  const updated = {
    ...existing,
    status: nextStatus,
    quantityFulfilled,
    updatedAt: new Date().toISOString(),
  };

  await repo.putNgoRequest(updated);
  return updated;
}
