import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';

const STYLES = {
  error: {
    container: 'border-rose-200 bg-rose-50 text-rose-800',
    icon: AlertCircle,
    iconColor: 'text-rose-500',
  },
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
    iconColor: 'text-emerald-500',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-800',
    icon: TriangleAlert,
    iconColor: 'text-amber-500',
  },
  info: {
    container: 'border-sky-200 bg-sky-50 text-sky-800',
    icon: Info,
    iconColor: 'text-sky-500',
  },
};

export default function Alert({ variant = 'info', title, children, className = '' }) {
  const style = STYLES[variant] || STYLES.info;
  const Icon = style.icon;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${style.container} ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'mt-0.5 opacity-95' : ''}>{children}</div>
      </div>
    </div>
  );
}
