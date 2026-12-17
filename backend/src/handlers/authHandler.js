import { jsonResponse } from '../utils/response.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import * as authService from '../services/authService.js';
import * as userService from '../services/userService.js';

export async function handleRegister({ body }) {
  const result = await authService.registerUser(body);
  return jsonResponse(201, result);
}

export async function handleLogin({ body }) {
  const result = await authService.loginUser(body);
  return jsonResponse(200, result);
}

export async function handleMe({ headers }) {
  const user = await requireAuth(headers);
  const session = await authService.getCurrentSession(user);
  return jsonResponse(200, session);
}

export async function handleGetProfile({ headers }) {
  const user = await requireAuth(headers);
  const profile = await userService.getProfile(user);
  return jsonResponse(200, { user: profile });
}

export async function handleUpdateProfile({ headers, body }) {
  const user = await requireAuth(headers);
  const updated = await userService.updateProfile(user, body);
  return jsonResponse(200, { user: updated });
}
