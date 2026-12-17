export const DONATION_CATEGORIES = [
  'Blankets',
  'Jackets',
  'Sweaters',
  'Winter clothes',
  'Socks',
  'Shoes',
  'Other winter essentials',
];

export const ITEM_CONDITIONS = [
  'New (Unused)',
  'Like New',
  'Gently Used (Clean)',
  'Good Condition',
];

export const DONATION_STATUSES = [
  'Pending',
  'Approved',
  'Assigned',
  'Pickup Scheduled',
  'Picked Up',
  'Delivered',
  'Completed',
  'Cancelled',
];

export const VOLUNTEER_TASK_STATUSES = [
  'Available',
  'Accepted',
  'Pickup Scheduled',
  'Picked Up',
  'Out for Delivery',
  'Delivered',
  'Completed',
];

export const USER_ROLES = {
  DONOR: 'donor',
  NGO: 'ngo',
  VOLUNTEER: 'volunteer',
  ADMIN: 'admin',
};

export const ROLE_DASHBOARD_MAP = {
  donor: '/donor/dashboard',
  ngo: '/ngo/dashboard',
  volunteer: '/volunteer/dashboard',
  admin: '/admin/dashboard',
};
