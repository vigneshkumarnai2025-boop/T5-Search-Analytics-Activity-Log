import { HERO_METRICS } from '../../utils/constants';

export default function StatsBar() {
  return (
    <section aria-label="Program highlights" className="border-b border-slate-100 bg-white">
      <div className="container-app py-10">
        <div className="grid grid-cols-2 gap-6 sm:gap-8 md:grid-cols-4">
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="text-center">
              <p className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {metric.value}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-500">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
