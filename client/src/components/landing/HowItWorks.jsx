import { CheckCircle2, Rocket, UserPlus, Users } from 'lucide-react';
import { PROCESS_STEPS } from '../../utils/constants';
import SectionHeader from '../common/SectionHeader';

const ICON_MAP = {
  UserPlus,
  CheckCircle2,
  Users,
  Rocket,
};

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-white py-20">
      <div className="container-app">
        <SectionHeader
          eyebrow="Simple Workflow"
          title="From application to completion in four steps"
          description="No scattered spreadsheets or email threads—every milestone lives inside one transparent workflow."
        />

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || CheckCircle2;
            return (
              <div key={item.step} className="relative">
                {idx < PROCESS_STEPS.length - 1 && (
                  <div className="pointer-events-none absolute left-14 top-7 hidden h-px w-[calc(100%-2rem)] bg-slate-200 lg:block" />
                )}
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <Icon className="h-6 w-6" />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
