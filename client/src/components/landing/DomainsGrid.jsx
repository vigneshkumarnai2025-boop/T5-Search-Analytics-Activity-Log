import {
  BrainCircuit,
  Clock,
  Cloud,
  Code2,
  Palette,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { DOMAINS } from '../../utils/constants';
import Card from '../common/Card';
import SectionHeader from '../common/SectionHeader';

const ICON_MAP = {
  Code2,
  BrainCircuit,
  Palette,
  Cloud,
  ShieldCheck,
  Smartphone,
};

export default function DomainsGrid() {
  return (
    <section id="domains" className="scroll-mt-20 bg-slate-50/60 py-20">
      <div className="container-app">
        <SectionHeader
          eyebrow="Internship Tracks"
          title="Choose the domain that matches your career goal"
          description="Every track combines structured milestones, hands-on submissions, and direct guidance from an assigned mentor."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {DOMAINS.map((domain) => {
            const Icon = ICON_MAP[domain.icon] || Code2;
            return (
              <Card key={domain.id} hover className="flex h-full flex-col">
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border ${domain.accent}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    <Clock className="h-3.5 w-3.5" />
                    {domain.duration}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900">{domain.name}</h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {domain.level}
                </p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                  {domain.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {domain.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
