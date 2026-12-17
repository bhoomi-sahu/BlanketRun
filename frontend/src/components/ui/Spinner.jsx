import { Loader2 } from 'lucide-react';

/**
 * Centered loading spinner for async API actions and page transitions.
 */
export default function Spinner({ label = 'Loading...', size = 'md', className = '' }) {
  const sizeClass = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';
  return (
    <div className={`flex items-center justify-center gap-2.5 text-forest/80 ${className}`}>
      <Loader2 className={`animate-spin text-gold ${sizeClass}`} />
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );
}
