import { jsonResponse } from '../utils/response.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import * as ngoService from '../services/ngoService.js';
import * as matchingService from '../services/matchingService.js';

export async function handleRegisterNgo({ headers, body }) {
  const user = await requireAuth(headers);
  const ngo = await ngoService.registerNgoProfile(user, body);
  return jsonResponse(201, { ngo });
}

export async function handleListNgos() {
  const ngos = await ngoService.listAllNgos();
  return jsonResponse(200, { ngos });
}

export async function handleGetNgo({ params }) {
  const data = await ngoService.getNgoDetails(params.id);
  return jsonResponse(200, data);
}

export async function handleCreateNgoRequest({ headers, body }) {
  const user = await requireAuth(headers);
  const request = await ngoService.createNeedRequest(user, body);
  return jsonResponse(201, { request });
}

export async function handleListNgoRequests({ headers, query }) {
  let user = null;
  if (query?.mine === 'true') {
    user = await requireAuth(headers);
  }
  const requests = await ngoService.listNeedRequests({
    user,
    mine: query?.mine === 'true',
  });
  return jsonResponse(200, { requests });
}

export async function handleUpdateNgoRequest({ headers, params, body }) {
  const user = await requireAuth(headers);
  const request = await ngoService.updateNeedRequest(user, params.id, body);
  return jsonResponse(200, { request });
}

export async function handleGetNgoMatches({ headers }) {
  const user = await requireAuth(headers);
  const result = await matchingService.getMatchesForNgoUser(user);
  return jsonResponse(200, result);
}
