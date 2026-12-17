import { jsonResponse } from '../utils/response.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import * as donationService from '../services/donationService.js';

export async function handleCreateDonation({ headers, body }) {
  const user = await requireAuth(headers);
  const donation = await donationService.createDonation(user, body);
  return jsonResponse(201, { donation });
}

export async function handleListDonations({ headers }) {
  const user = await requireAuth(headers);
  const donations = await donationService.listDonationsForUser(user);
  return jsonResponse(200, { donations });
}

export async function handleListMyDonations({ headers }) {
  const user = await requireAuth(headers);
  const donations = await donationService.listDonationsForUser(user);
  return jsonResponse(200, { donations });
}

export async function handleGetDonation({ headers, params }) {
  const user = await requireAuth(headers);
  const details = await donationService.getDonationDetails(user, params.id);
  return jsonResponse(200, details);
}

export async function handleUpdateDonation({ headers, params, body }) {
  const user = await requireAuth(headers);
  const donation = await donationService.updateDonationDetails(user, params.id, body);
  return jsonResponse(200, { donation });
}

export async function handleUpdateDonationStatus({ headers, params, body }) {
  const user = await requireAuth(headers);
  const donation = await donationService.transitionDonationStatus(user, params.id, body);
  return jsonResponse(200, { donation });
}
