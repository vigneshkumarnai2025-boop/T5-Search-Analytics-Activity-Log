import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-slate-50 via-white to-white">
      <div className="bg-grid-subtle pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-brand-200/35 blur-3xl" />

      <div className="container-app relative grid items-center gap-12 py-16 lg:grid-cols-12 lg:py-24">
        {/* Left Copy */}
        <div className="lg:col-span-7">
          <Badge variant="brand" className="mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Cohort 2026 Applications Open
          </Badge>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
            Manage Your Entire{' '}
            <span className="bg-gradient-to-r from-brand-600 to-sky-500 bg-clip-text text-transparent">
              Internship Journey
            </span>{' '}
            in One Portal
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Megthiran connects ambitious interns, industry mentors, and program admins in
            a unified workspace—from domain selection and application reviews to task
            submissions and progress analytics.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button to="/register" size="lg">
              Start Your Application
              <ArrowRight className="h-5 w-5" />
            </Button>
            <Button href="#how-it-works" variant="secondary" size="lg">
              See How It Works
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />6 Specialized Domains
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Dedicated Mentor Pairing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Live Progress Tracking
            </span>
          </div>
        </div>

        {/* Right Interactive-Looking Dashboard Preview */}
        <div className="lg:col-span-5">
          <div className="relative rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card sm:p-6">
            {/* Mock Topbar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Intern Snapshot
                </p>
                <p className="mt-0.5 text-base font-bold text-slate-900">
                  Web Development Track
                </p>
              </div>
              <Badge variant="emerald">Approved</Badge>
            </div>

            {/* Progress Bar */}
            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-700">Overall Progress</span>
                <span className="font-bold text-brand-600">75%</span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-brand-600 to-sky-500" />
              </div>
              <p className="mt-2 text-xs text-slate-500">3 of 4 milestone tasks approved</p>
            </div>

            {/* Mini Cards */}
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-100 p-3.5 transition-colors hover:border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Mentor Assigned</p>
                    <p className="text-xs text-slate-500">Senior Full-Stack Engineer</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-600">Active</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 p-3.5 transition-colors hover:border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                    <ClipboardCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      REST API Integration
                    </p>
                    <p className="text-xs text-slate-500">Submission scored 94/100</p>
                  </div>
                </div>
                <Badge variant="sky">Reviewed</Badge>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 p-3.5 transition-colors hover:border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Analytics &amp; Deployment
                    </p>
                    <p className="text-xs text-slate-500">Due in 5 days</p>
                  </div>
                </div>
                <Badge variant="amber">In Progress</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
