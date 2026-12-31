import { ArrowRight } from 'lucide-react';
import Button from '../common/Button';

export default function CTASection() {
  return (
    <section className="bg-white pb-20 pt-4">
      <div className="container-app">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-slate-900 px-6 py-14 text-center shadow-card sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Ready to launch your internship track?
            </h2>
            <p className="mt-4 text-base text-brand-100 sm:text-lg">
              Create your free intern account, choose your domain, and track every step
              from approval to final project review.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                to="/register"
                size="lg"
                className="bg-white text-brand-700 hover:bg-brand-50"
              >
                Create Intern Account
                <ArrowRight className="h-5 w-5" />
              </Button>
              <Button
                to="/login"
                size="lg"
                className="border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                Sign In to Portal
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
