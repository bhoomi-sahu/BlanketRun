import { AppError, corsHeaders, errorResponse } from '../utils/response.js';
import * as authHandler from './authHandler.js';
import * as donationHandler from './donationHandler.js';
import * as ngoHandler from './ngoHandler.js';
import * as volunteerHandler from './volunteerHandler.js';
import * as adminHandler from './adminHandler.js';
import * as publicHandler from './publicHandler.js';

const routes = [
  // Health & Public
  { method: 'GET', pattern: /^\/health$/, fn: publicHandler.handleHealth },
  { method: 'GET', pattern: /^\/public\/overview$/, fn: publicHandler.handlePublicOverview },
  { method: 'POST', pattern: /^\/public\/contact$/, fn: publicHandler.handlePublicContact },

  // Notifications
  { method: 'GET', pattern: /^\/notifications$/, fn: publicHandler.handleListNotifications },
  { method: 'PATCH', pattern: /^\/notifications\/read-all$/, fn: publicHandler.handleMarkAllRead },

  // Auth & Users
  { method: 'POST', pattern: /^\/auth\/register$/, fn: authHandler.handleRegister },
  { method: 'POST', pattern: /^\/auth\/login$/, fn: authHandler.handleLogin },
  { method: 'GET', pattern: /^\/auth\/me$/, fn: authHandler.handleMe },
  { method: 'GET', pattern: /^\/users\/profile$/, fn: authHandler.handleGetProfile },
  { method: 'PUT', pattern: /^\/users\/profile$/, fn: authHandler.handleUpdateProfile },

  // Donations (static paths before :id)
  { method: 'GET', pattern: /^\/donations\/my$/, fn: donationHandler.handleListMyDonations },
  { method: 'POST', pattern: /^\/donations$/, fn: donationHandler.handleCreateDonation },
  { method: 'GET', pattern: /^\/donations$/, fn: donationHandler.handleListDonations },
  {
    method: 'PATCH',
    pattern: /^\/donations\/(?<id>[^/]+)\/status$/,
    fn: donationHandler.handleUpdateDonationStatus,
  },
  { method: 'GET', pattern: /^\/donations\/(?<id>[^/]+)$/, fn: donationHandler.handleGetDonation },
  { method: 'PUT', pattern: /^\/donations\/(?<id>[^/]+)$/, fn: donationHandler.handleUpdateDonation },

  // NGOs (static paths before :id)
  { method: 'POST', pattern: /^\/ngos\/register$/, fn: ngoHandler.handleRegisterNgo },
  { method: 'GET', pattern: /^\/ngos\/matches$/, fn: ngoHandler.handleGetNgoMatches },
  { method: 'POST', pattern: /^\/ngos\/requests$/, fn: ngoHandler.handleCreateNgoRequest },
  { method: 'GET', pattern: /^\/ngos\/requests$/, fn: ngoHandler.handleListNgoRequests },
  {
    method: 'PATCH',
    pattern: /^\/ngos\/requests\/(?<id>[^/]+)$/,
    fn: ngoHandler.handleUpdateNgoRequest,
  },
  { method: 'GET', pattern: /^\/ngos$/, fn: ngoHandler.handleListNgos },
  { method: 'GET', pattern: /^\/ngos\/(?<id>[^/]+)$/, fn: ngoHandler.handleGetNgo },

  // Volunteers
  {
    method: 'GET',
    pattern: /^\/volunteers\/directory$/,
    fn: volunteerHandler.handleListVolunteerDirectory,
  },
  { method: 'GET', pattern: /^\/volunteers\/tasks$/, fn: volunteerHandler.handleListVolunteerTasks },
  {
    method: 'POST',
    pattern: /^\/volunteers\/tasks\/(?<id>[^/]+)\/accept$/,
    fn: volunteerHandler.handleAcceptTask,
  },
  {
    method: 'PATCH',
    pattern: /^\/volunteers\/tasks\/(?<id>[^/]+)\/status$/,
    fn: volunteerHandler.handleUpdateTaskStatus,
  },

  // Admin
  { method: 'GET', pattern: /^\/admin\/dashboard$/, fn: adminHandler.handleAdminDashboard },
  { method: 'GET', pattern: /^\/admin\/users$/, fn: adminHandler.handleAdminUsers },
  {
    method: 'PATCH',
    pattern: /^\/admin\/ngos\/(?<id>[^/]+)\/verify$/,
    fn: adminHandler.handleAdminVerifyNgo,
  },
  { method: 'GET', pattern: /^\/admin\/donations$/, fn: adminHandler.handleAdminDonations },
];

function normalizePath(event) {
  let rawPath = event.rawPath || event.path || '/';
  const stage = event.requestContext?.stage;
  if (stage && stage !== '$default' && rawPath.startsWith(`/${stage}/`)) {
    rawPath = rawPath.slice(stage.length + 1);
  }
  if (rawPath.length > 1 && rawPath.endsWith('/')) {
    rawPath = rawPath.slice(0, -1);
  }
  return rawPath;
}

function parseBody(event) {
  if (!event.body) return {};
  if (typeof event.body === 'object') return event.body;
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64').toString('utf8')
      : event.body;
    return raw ? JSON.parse(raw) : {};
  } catch {
    throw new AppError(400, 'Malformed JSON request body.');
  }
}

/**
 * AWS Lambda entrypoint compatible with API Gateway REST (v1) and HTTP (v2) payloads.
 */
export async function handler(event) {
  const method = (
    event.httpMethod ||
    event.requestContext?.http?.method ||
    'GET'
  ).toUpperCase();

  if (method === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders(), body: '' };
  }

  try {
    const path = normalizePath(event);
    const query = event.queryStringParameters || {};
    const headers = event.headers || {};
    const body = parseBody(event);

    for (const route of routes) {
      if (route.method !== method) continue;
      const match = path.match(route.pattern);
      if (match) {
        return await route.fn({
          headers,
          query,
          body,
          params: match.groups || {},
          event,
        });
      }
    }

    return errorResponse(404, `Route not found: ${method} ${path}`);
  } catch (err) {
    if (err instanceof AppError) {
      return errorResponse(err.statusCode, err.message, err.details);
    }
    console.error('Unhandled API error:', err);
    return errorResponse(500, 'Internal server error.');
  }
}
