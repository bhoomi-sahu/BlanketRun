import { AppError } from './response.js';

export const ALLOWED_PUBLIC_ROLES = ['donor', 'ngo', 'volunteer'];
export const ALL_ROLES = ['donor', 'ngo', 'volunteer', 'admin'];

export const DONATION_CATEGORIES = [
  'Blankets',
  'Jackets',
  'Sweaters',
  'Winter clothes',
  'Socks',
  'Shoes',
  'Other winter essentials',
];

export const DONATION_STATUS_TRANSITIONS = {
  Pending: ['Approved', 'Cancelled'],
  Approved: ['Assigned', 'Cancelled'],
  Assigned: ['Pickup Scheduled', 'Picked Up'],
  'Pickup Scheduled': ['Picked Up'],
  'Picked Up': ['Delivered'],
  Delivered: ['Completed'],
  Completed: [],
  Cancelled: [],
};

export const VOLUNTEER_STATUS_TRANSITIONS = {
  Available: ['Accepted'],
  Accepted: ['Pickup Scheduled'],
  'Pickup Scheduled': ['Picked Up'],
  'Picked Up': ['Out for Delivery'],
  'Out for Delivery': ['Delivered'],
  Delivered: ['Completed'],
  Completed: [],
};

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

export function validateEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function requireNonEmptyString(value, fieldName, min = 1, max = 500) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw new AppError(400, `${fieldName} must be between ${min} and ${max} characters.`);
  }
  return value.trim();
}

export function validateBase64Image(imageData) {
  if (!imageData) return null;
  if (typeof imageData !== 'string') {
    throw new AppError(400, 'Invalid image format.');
  }
  const match = imageData.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new AppError(400, 'Only base64 JPEG, PNG, or WEBP images are allowed.');
  }
  const mimeType = match[1];
  const base64Body = match[2];
  const byteLength = Buffer.byteLength(base64Body, 'base64');
  if (byteLength > MAX_IMAGE_BYTES) {
    throw new AppError(400, 'Image exceeds the 2 MB size limit.');
  }
  return { mimeType, base64Body, buffer: Buffer.from(base64Body, 'base64') };
}
