import {
  BarChart3,
  Check,
  GitPullRequest,
  GraduationCap,
  LayoutDashboard,
  Lock,
  Shield,
} from 'lucide-react';
import {
  ADMIN_BENEFITS,
  INTERN_BENEFITS,
  PORTAL_FEATURES,
} from '../../utils/constants';
import Card from '../common/Card';
import SectionHeader from '../common/SectionHeader';

const FEATURE_ICONS = {
  LayoutDashboard,
  GitPullRequest,
  BarChart3,
  Lock,
};

export default function Benefits() {
  return (
    <section id="features" className="scroll-mt-20 bg-slate-50/60 py-20">
      <div className="container-app">
        <SectionHeader
          eyebrow="Built for Both Roles"
          title="One platform, tailored experiences for interns and admins"
          description="Role-based dashboards ensure everyone sees exactly what they need—nothing more, nothing less."
        />

        {/* Intern vs Admin Cards */}
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <Card className="border-brand-100 bg-white">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">For Interns</h3>
                <p className="text-sm text-slate-500">Focus on learning &amp; shipping projects</p>
              </div>
            </div>
            <ul className="mt-6 space-y-3.5">
              {INTERN_BENEFITS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-slate-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="border-slate-800 bg-slate-900 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-sky-400">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">For Program Admins</h3>
                <p className="text-sm text-slate-400">Run cohorts cleanly at scale</p>
              </div>
            </div>
            <ul className="mt-6 space-y-3.5">
              {ADMIN_BENEFITS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-slate-200">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-sky-300">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Platform Feature Tiles */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PORTAL_FEATURES.map((feature) => {
            const Icon = FEATURE_ICONS[feature.icon] || LayoutDashboard;
            return (
              <Card key={feature.title} hover padding="p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                  <Icon className="h-5 w-5" />
                </div>
                <h4 className="mt-4 text-base font-bold text-slate-900">{feature.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
