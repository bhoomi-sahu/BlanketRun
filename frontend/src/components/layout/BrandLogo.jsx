import { Link } from 'react-router-dom';

/**
 * BlanketRun geometric emblem + wordmark.
 */
export default function BrandLogo({ light = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
          light ? 'bg-gold text-forest-dark' : 'bg-forest text-cream'
        }`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path
            d="M6 10.5C6 8.567 7.567 7 9.5 7H22.5C24.433 7 26 8.567 26 10.5V17.5C26 21.642 22.642 25 18.5 25H9.5C7.567 25 6 23.433 6 21.5V10.5Z"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M6 13H26M11 7V25"
            stroke={light ? '#123D32' : '#D69B55'}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="19.5" cy="18.5" r="2.5" fill={light ? '#123D32' : '#D69B55'} />
        </svg>
      </span>
      <div className="flex flex-col leading-none">
        <span
          className={`font-heading text-xl font-bold tracking-tight ${
            light ? 'text-cream' : 'text-forest'
          }`}
        >
          Blanket<span className="text-gold">Run</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-wider uppercase ${
            light ? 'text-cream/70' : 'text-charcoal/60'
          }`}
        >
          Winter Relief
        </span>
      </div>
    </Link>
  );
}
