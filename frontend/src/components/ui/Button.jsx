import { Link } from 'react-router-dom';

const variants = {
  primary:
    'bg-gold text-forest-dark font-semibold hover:bg-gold-hover shadow-soft active:scale-[0.99]',
  secondary:
    'bg-forest text-cream font-semibold hover:bg-forest-light shadow-soft active:scale-[0.99]',
  outline:
    'border-2 border-forest text-forest font-semibold hover:bg-forest hover:text-cream',
  'outline-light':
    'border-2 border-cream/40 text-cream font-semibold hover:bg-cream/10 hover:border-cream',
  ghost:
    'text-forest font-medium hover:bg-soft-green',
  danger:
    'bg-red-600 text-white font-semibold hover:bg-red-700 shadow-soft',
};

const sizes = {
  sm: 'px-3.5 py-2 text-sm rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-7 py-3.5 text-base rounded-xl gap-2.5',
};

/**
 * Reusable button supporting link navigation (`to`) and native button actions.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';
  const classes = `${baseClasses} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} className={classes} {...props}>
      {children}
    </button>
  );
}
