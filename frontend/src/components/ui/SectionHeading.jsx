import Badge from './Badge';

/**
 * Standardized section header with optional eyebrow badge and subtitle.
 */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  light = false,
  className = '',
}) {
  const alignClass = align === 'left' ? 'text-left' : 'text-center mx-auto max-w-2xl';
  const titleColor = light ? 'text-cream' : 'text-forest';
  const subColor = light ? 'text-cream/80' : 'text-charcoal/75';

  return (
    <div className={`${alignClass} ${className}`}>
      {eyebrow && (
        <div className="mb-3">
          <Badge tone={light ? 'gold' : 'forest'}>{eyebrow}</Badge>
        </div>
      )}
      <h2 className={`text-3xl font-bold tracking-tight sm:text-4xl ${titleColor}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-4 text-base leading-relaxed sm:text-lg ${subColor}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
