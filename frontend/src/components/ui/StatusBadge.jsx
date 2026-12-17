import Badge from './Badge';

const statusToneMap = {
  Pending: 'warning',
  Approved: 'info',
  Assigned: 'gold',
  'Pickup Scheduled': 'gold',
  'Picked Up': 'info',
  'Out for Delivery': 'info',
  Delivered: 'forest',
  Completed: 'success',
  Cancelled: 'danger',
  Rejected: 'danger',
  Available: 'cream',
  Accepted: 'info',
  Verified: 'success',
  'Pending Verification': 'warning',
  Open: 'warning',
  'Partially Fulfilled': 'info',
  Fulfilled: 'success',
};

/**
 * Renders semantic color-coded status pills for donations, tasks, NGOs, and requests.
 */
export default function StatusBadge({ status, className = '' }) {
  return (
    <Badge tone={statusToneMap[status] || 'neutral'} className={className}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {status}
    </Badge>
  );
}
