const cardVariants = {
  white: 'bg-white border border-forest/10 shadow-soft',
  cream: 'bg-cream-light border border-cream-dark shadow-soft',
  soft: 'bg-soft-green border border-forest/10',
  forest: 'bg-forest text-cream border border-forest-light shadow-card',
};

/**
 * Elevated surface container used across landing sections and dashboards.
 */
export default function Card({
  children,
  variant = 'white',
  hover = false,
  className = '',
  ...props
}) {
  const hoverStyles = hover
    ? 'transition-all duration-200 hover:-translate-y-1 hover:shadow-card'
    : '';

  return (
    <div
      className={`rounded-2xl ${cardVariants[variant] || cardVariants.white} ${hoverStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
