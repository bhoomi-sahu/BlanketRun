import { PackageOpen } from 'lucide-react';

/**
 * Consistent empty state block when a list or query returns zero items.
 */
export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description = 'Items will appear here once created.',
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-forest/20 bg-cream-light/60 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-soft-green text-forest">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-forest">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-charcoal/70">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
