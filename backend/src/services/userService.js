import { repo } from '../repositories/index.js';
import { requireNonEmptyString } from '../utils/validators.js';
import { sanitizeUser } from './authService.js';

export async function getProfile(user) {
  return sanitizeUser(user);
}

export async function updateProfile(user, body) {
  const name = requireNonEmptyString(body?.name, 'Full name', 2, 120);
  const phone = requireNonEmptyString(body?.phone, 'Phone number', 5, 30);
  const address = requireNonEmptyString(body?.address, 'Address', 3, 250);

  const updated = {
    ...user,
    name,
    phone,
    address,
    updatedAt: new Date().toISOString(),
  };

  await repo.putUser(updated);
  return sanitizeUser(updated);
}
