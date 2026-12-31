import { Link } from 'react-router-dom';
import { Layers, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { NAV_LINKS } from '../../utils/constants';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="container-app py-14">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <Layers className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                Megthiran
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              A centralized internship management platform for registrations, domain
              selection, mentor allocation, project submissions, and progress analytics.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Project ID: 26T-M2-FSWD-P01
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/login"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Portal Login
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Intern Registration
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span>internships@megthiran.edu</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span>Remote-First Cohort · Global Access</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {year} Megthiran Internship Management Portal. All rights reserved.</p>
          <p>Built with React, Tailwind CSS, Node.js, Express &amp; MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
