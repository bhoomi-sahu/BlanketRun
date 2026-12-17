import { verifyToken } from '../utils/crypto.js';
import { AppError } from '../utils/response.js';
import { repo } from '../repositories/index.js';

/**
 * Extracts and verifies JWT Bearer token from the request headers.
 */
export async function requireAuth(headers) {
  const authHeader = headers?.authorization || headers?.Authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new AppError(401, 'Authentication token is missing.');
  }

  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload?.userId) {
    throw new AppError(401, 'Invalid or expired authentication token.');
  }

  const user = await repo.getUserById(payload.userId);
  if (!user) {
    throw new AppError(401, 'User account no longer exists.');
  }

  return user;
}

/**
 * Enforces role-based access control for protected endpoints.
 */
export function requireRole(user, allowedRoles) {
  if (!user || !allowedRoles.includes(user.role)) {
    throw new AppError(403, 'You do not have permission to perform this action.');
  }
}
