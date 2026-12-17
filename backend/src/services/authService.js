import { repo } from '../repositories/index.js';
import { generateId, hashPassword, signToken, verifyPassword } from '../utils/crypto.js';
import { AppError } from '../utils/response.js';
import {
  ALLOWED_PUBLIC_ROLES,
  requireNonEmptyString,
  validateEmail,
} from '../utils/validators.js';

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function registerUser(body) {
  const name = requireNonEmptyString(body?.name, 'Full name', 2, 120);
  const emailRaw = body?.email;
  if (!validateEmail(emailRaw)) {
    throw new AppError(400, 'Please enter a valid email address.');
  }
  const email = emailRaw.trim().toLowerCase();

  const password = body?.password;
  if (typeof password !== 'string' || password.length < 8) {
    throw new AppError(400, 'Password must be at least 8 characters long.');
  }

  const role = body?.role || 'donor';
  if (!ALLOWED_PUBLIC_ROLES.includes(role)) {
    throw new AppError(400, 'Invalid registration role. Choose donor, ngo, or volunteer.');
  }

  const phone = requireNonEmptyString(body?.phone, 'Phone number', 5, 30);
  const address = requireNonEmptyString(body?.address, 'Address', 3, 250);

  const existing = await repo.getUserByEmail(email);
  if (existing) {
    throw new AppError(409, 'An account with this email already exists.');
  }

  const now = new Date().toISOString();
  const user = {
    userId: generateId('usr'),
    name,
    email,
    passwordHash: hashPassword(password),
    role,
    phone,
    address,
    createdAt: now,
  };

  await repo.putUser(user);

  let ngo = null;
  if (role === 'ngo') {
    const details = body?.ngoDetails || body;
    const organizationName = requireNonEmptyString(
      details?.organizationName || name,
      'Organization name',
      2,
      160
    );
    const description = requireNonEmptyString(
      details?.description || 'Community winter shelter & relief partner',
      'Organization description',
      5,
      600
    );
    ngo = {
      ngoId: generateId('ngo'),
      userId: user.userId,
      organizationName,
      description,
      address: (details?.address || address).trim(),
      contact: (details?.contact || phone).trim(),
      verificationStatus: 'Pending Verification',
      createdAt: now,
    };
    await repo.putNgo(ngo);
  }

  const token = signToken({ userId: user.userId, role: user.role, email: user.email });
  return {
    token,
    user: sanitizeUser(user),
    ngo,
  };
}

export async function loginUser(body) {
  const emailRaw = body?.email;
  const password = body?.password;
  if (!validateEmail(emailRaw) || typeof password !== 'string' || !password) {
    throw new AppError(400, 'Valid email and password are required.');
  }

  const user = await repo.getUserByEmail(emailRaw);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const ngo = user.role === 'ngo' ? await repo.getNgoByUserId(user.userId) : null;
  const token = signToken({ userId: user.userId, role: user.role, email: user.email });

  return {
    token,
    user: sanitizeUser(user),
    ngo,
  };
}

export async function getCurrentSession(user) {
  const ngo = user.role === 'ngo' ? await repo.getNgoByUserId(user.userId) : null;
  return {
    user: sanitizeUser(user),
    ngo,
  };
}
