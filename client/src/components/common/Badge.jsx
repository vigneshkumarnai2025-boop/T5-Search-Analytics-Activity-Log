import { BADGE_VARIANTS } from '../../utils/constants';

export default function Badge({ children, variant = 'brand', className = '' }) {
  const variantClass = BADGE_VARIANTS[variant] || BADGE_VARIANTS.brand;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${variantClass} ${className}`}
    >
      {children}
    </span>
  );
}
