import { jsonResponse } from '../utils/response.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import * as volunteerService from '../services/volunteerService.js';

export async function handleListVolunteerDirectory({ headers }) {
  const user = await requireAuth(headers);
  requireRole(user, ['ngo', 'admin']);
  const volunteers = await volunteerService.listVolunteerDirectory();
  return jsonResponse(200, { volunteers });
}

export async function handleListVolunteerTasks({ headers }) {
  const user = await requireAuth(headers);
  const tasks = await volunteerService.getVolunteerTasks(user);
  return jsonResponse(200, tasks);
}

export async function handleAcceptTask({ headers, params }) {
  const user = await requireAuth(headers);
  const task = await volunteerService.acceptVolunteerTask(user, params.id);
  return jsonResponse(200, { task });
}

export async function handleUpdateTaskStatus({ headers, params, body }) {
  const user = await requireAuth(headers);
  const task = await volunteerService.updateVolunteerTaskStatus(user, params.id, body);
  return jsonResponse(200, { task });
}
