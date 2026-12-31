import { Loader2 } from 'lucide-react';

export default function Spinner({ label = 'Loading...', size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex flex-col items-center justify-center gap-2 text-slate-600 ${className}`}
    >
      <Loader2 className={`animate-spin text-brand-600 ${sizes[size] || sizes.md}`} />
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );
}
