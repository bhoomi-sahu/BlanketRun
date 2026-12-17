const toneClasses = {
  forest: 'bg-soft-green text-forest border border-forest/15',
  gold: 'bg-gold-light text-forest-dark border border-gold/40',
  cream: 'bg-cream text-forest border border-cream-dark',
  dark: 'bg-forest text-cream border border-forest-light',
  success: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border border-amber-200',
  danger: 'bg-rose-50 text-rose-800 border border-rose-200',
  info: 'bg-sky-50 text-sky-800 border border-sky-200',
  neutral: 'bg-light-gray text-charcoal border border-gray-200',
};

/**
 * Pill badge for category tags, eyebrows, and verification or workflow statuses.
 */
export default function Badge({ children, tone = 'forest', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${toneClasses[tone] || toneClasses.forest} ${className}`}
    >
      {children}
    </span>
  );
}
