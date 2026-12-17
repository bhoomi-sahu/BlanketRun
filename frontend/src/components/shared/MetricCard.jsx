import Card from '../ui/Card';

/**
 * Reusable metric KPI tile for Donor, NGO, Volunteer, and Admin dashboards.
 */
export default function MetricCard({ label, value, icon: Icon, hint, tone = 'forest' }) {
  const iconBg =
    tone === 'gold'
      ? 'bg-gold-light text-forest-dark'
      : tone === 'success'
      ? 'bg-emerald-50 text-emerald-700'
      : tone === 'warning'
      ? 'bg-amber-50 text-amber-700'
      : 'bg-soft-green text-forest';

  return (
    <Card variant="white" className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/60">
            {label}
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-forest sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-charcoal/65">{hint}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </Card>
  );
}
