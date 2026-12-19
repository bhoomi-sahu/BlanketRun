import crypto from 'node:crypto';
import { env } from '../config/env.js';

/**
 * Hashes a plain-text password using scrypt with a random 16-byte salt.
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/**
 * Verifies a plain-text password against a stored `salt:hash` string in constant time.
 */
export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str) {
  if (
    typeof str !== 'string' ||
    !str ||
    str.length % 4 === 1 ||
    !/^[A-Za-z0-9_-]+$/.test(str)
  ) {
    return null;
  }

  const padLen = (4 - (str.length % 4)) % 4;
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  const decoded = Buffer.from(padded, 'base64');
  const canonical = decoded
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return canonical === str ? decoded : null;
}

function parseJsonSegment(segment) {
  const decoded = base64UrlDecode(segment);
  if (!decoded) return null;

  try {
    return JSON.parse(decoded.toString('utf8'));
  } catch {
    return null;
  }
}

/**
 * Signs a compact HS256 JWT token using Node's native crypto module.
 */
export function signToken(payload, expiresInSeconds = env.jwtExpiresInSeconds) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + expiresInSeconds,
    })
  );
  const signature = crypto
    .createHmac('sha256', env.jwtSecret)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${header}.${body}.${signature}`;
}

/**
 * Verifies an HS256 JWT signature and expiration timestamp.
 */
export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  if (!header || !body || !sig) return null;

  const decodedHeader = parseJsonSegment(header);
  if (
    !decodedHeader ||
    typeof decodedHeader !== 'object' ||
    Array.isArray(decodedHeader) ||
    decodedHeader.alg !== 'HS256' ||
    decodedHeader.typ !== 'JWT'
  ) {
    return null;
  }

  const expected = crypto
    .createHmac('sha256', env.jwtSecret)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  const decoded = parseJsonSegment(body);
  if (
    !decoded ||
    typeof decoded !== 'object' ||
    Array.isArray(decoded) ||
    typeof decoded.exp !== 'number' ||
    !Number.isFinite(decoded.exp) ||
    typeof decoded.iat !== 'number' ||
    !Number.isFinite(decoded.iat)
  ) {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  if (decoded.exp <= now) return null;
  return decoded;
}

export function generateId(prefix = 'id') {
  return `${prefix}_${crypto.randomUUID()}`;
}
