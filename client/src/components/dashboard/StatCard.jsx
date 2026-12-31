import Card from '../common/Card';

export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accentClass = 'bg-brand-50 text-brand-600 ring-brand-100',
}) {
  return (
    <Card padding="p-5" className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {value}
        </p>
        {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
      </div>
      {Icon && (
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${accentClass}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </Card>
  );
}
