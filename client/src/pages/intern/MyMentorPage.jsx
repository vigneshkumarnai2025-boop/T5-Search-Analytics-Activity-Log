import { useCallback, useEffect, useState } from 'react';
import { Building2, ExternalLink, Mail, UserCheck } from 'lucide-react';
import { mentorApi } from '../../api/portalApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { INTERN_NAV_ITEMS } from '../../utils/navigation';
import { formatStatusLabel, getInitials } from '../../utils/formatters';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';

export default function MyMentorPage() {
  const [mentor, setMentor] = useState(null);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMentor = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await mentorApi.getMine();
      setMentor(res.data.mentor);
      setApplicationStatus(res.data.applicationStatus);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load mentor details.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMentor();
  }, [loadMentor]);

  return (
    <DashboardLayout
      title="My Mentor"
      subtitle="View your assigned domain mentor and contact details"
      navItems={INTERN_NAV_ITEMS}
    >
      {error && (
        <Alert variant="error" className="mb-6">
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <Spinner size="lg" label="Loading mentor profile..." />
        </div>
      ) : !mentor ? (
        <Card className="mx-auto max-w-2xl">
          <EmptyState
            icon={UserCheck}
            title="No mentor assigned yet"
            description={
              !applicationStatus
                ? 'You have not submitted an internship application yet. Apply and select your domain first.'
                : applicationStatus === 'approved'
                  ? 'Your application is approved! A program admin will allocate an available mentor matching your domain soon.'
                  : `Your application status is currently ${formatStatusLabel(applicationStatus)}. Mentor allocation happens after approval.`
            }
            actionLabel={!applicationStatus ? 'Submit Application' : 'View Application'}
            actionTo="/intern/application"
          />
        </Card>
      ) : (
        <Card className="mx-auto max-w-2xl" padding="p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-sky-500 font-display text-2xl font-extrabold text-white shadow-sm">
              {getInitials(mentor.name)}
            </div>
            <div>
              <Badge variant="brand" className="mb-2">
                {mentor.domain}
              </Badge>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                {mentor.name}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-slate-600">{mentor.title}</p>
            </div>
          </div>

          {mentor.bio && (
            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
              {mentor.bio}
            </div>
          )}

          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Mail className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Email
                </p>
                <a
                  href={`mailto:${mentor.email}`}
                  className="truncate font-medium text-brand-600 hover:text-brand-700"
                >
                  {mentor.email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-700">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Organization
                </p>
                <p className="font-medium text-slate-900">{mentor.company || 'Megthiran'}</p>
              </div>
            </div>
          </div>

          {mentor.linkedinUrl && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <a
                href={mentor.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                View LinkedIn Profile
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
        </Card>
      )}
    </DashboardLayout>
  );
}
