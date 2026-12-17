import { CheckCircle2, Clock } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';

/**
 * Renders timestamped DonationActivity entries in chronological order.
 */
export default function DonationTimeline({ activities = [] }) {
  if (!activities.length) {
    return (
      <p className="rounded-xl bg-light-gray p-4 text-sm text-charcoal/70">
        No activity events logged yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-5 border-l-2 border-forest/15 pl-6">
      {activities.map((entry, idx) => {
        const isLast = idx === activities.length - 1;
        return (
          <li key={entry.activityId || idx} className="relative">
            <span
              className={`absolute -left-[33px] top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                isLast
                  ? 'border-gold bg-gold text-forest-dark'
                  : 'border-forest/30 bg-white text-forest'
              }`}
            >
              {isLast ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Clock className="h-3 w-3" />
              )}
            </span>

            <div className="rounded-xl border border-forest/10 bg-cream-light/50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-forest">{entry.action}</p>
                <StatusBadge status={entry.newStatus} />
              </div>
              {entry.note && (
                <p className="mt-1 text-xs text-charcoal/75">{entry.note}</p>
              )}
              <p className="mt-1.5 text-[11px] text-charcoal/55">
                {new Date(entry.timestamp).toLocaleString()}
                {entry.previousStatus ? ` · From ${entry.previousStatus}` : ''}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
