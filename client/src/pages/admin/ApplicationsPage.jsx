import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { applicationApi, mentorApi } from '../../api/portalApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { ADMIN_NAV_ITEMS } from '../../utils/navigation';
import {
  APPLICATION_STATUS_OPTIONS,
  DOMAIN_OPTIONS,
  STATUS_BADGE_MAP,
} from '../../utils/constants';
import { formatDate, formatStatusLabel } from '../../utils/formatters';
import { useDebounce } from '../../hooks/useDebounce';
import DashboardLayout from '../../components/layout/DashboardLayout';
import FilterBar from '../../components/common/FilterBar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [mentorFilter, setMentorFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  // Review modal
  const [reviewApp, setReviewApp] = useState(null);
  const [reviewForm, setReviewForm] = useState({ status: 'approved', adminNotes: '' });
  const [savingReview, setSavingReview] = useState(false);

  // Mentor allocation modal
  const [mentorApp, setMentorApp] = useState(null);
  const [selectedMentorId, setSelectedMentorId] = useState('');
  const [savingMentor, setSavingMentor] = useState(false);

  // Delete modal
  const [deleteApp, setDeleteApp] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: 10 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (domainFilter) params.domain = domainFilter;
      if (statusFilter) params.status = statusFilter;
      if (mentorFilter) params.hasMentor = mentorFilter;

      const [appsRes, mentorsRes] = await Promise.all([
        applicationApi.list(params),
        mentorApi.list({ limit: 100, isActive: 'true' }),
      ]);
      setApplications(appsRes.data.applications || []);
      setMeta(appsRes.meta || null);
      setMentors(mentorsRes.data.mentors || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load applications.'));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, domainFilter, statusFilter, mentorFilter]);

  const hasFilters = Boolean(search || domainFilter || statusFilter || mentorFilter);
  const resetFilters = () => {
    setSearch('');
    setDomainFilter('');
    setStatusFilter('');
    setMentorFilter('');
    setPage(1);
  };

  useEffect(() => {
    loadData(page);
  }, [page, loadData]);

  const openReviewModal = (app) => {
    setReviewApp(app);
    setReviewForm({
      status: app.status === 'pending' ? 'approved' : app.status,
      adminNotes: app.adminNotes || '',
    });
    setError('');
    setSuccess('');
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    setSavingReview(true);
    setError('');
    try {
      const res = await applicationApi.updateStatus(reviewApp._id, reviewForm);
      setSuccess(res.message || 'Application updated.');
      setReviewApp(null);
      await loadData(page);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update application status.'));
    } finally {
      setSavingReview(false);
    }
  };

  const openMentorModal = (app) => {
    setMentorApp(app);
    setSelectedMentorId(app.assignedMentor?._id || '');
    setError('');
    setSuccess('');
  };

  const handleSaveMentor = async (e) => {
    e.preventDefault();
    setSavingMentor(true);
    setError('');
    try {
      const mentorId = selectedMentorId === '' ? null : selectedMentorId;
      const res = await applicationApi.allocateMentor(mentorApp._id, mentorId);
      setSuccess(res.message || 'Mentor assignment updated.');
      setMentorApp(null);
      await loadData(page);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to allocate mentor.'));
    } finally {
      setSavingMentor(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await applicationApi.remove(deleteApp._id);
      setSuccess('Application deleted.');
      setDeleteApp(null);
      await loadData(page);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete application.'));
    } finally {
      setDeleting(false);
    }
  };

  const matchingMentors = mentorApp
    ? mentors.filter((m) => m.domain === mentorApp.domain)
    : [];

  return (
    <DashboardLayout
      title="Applications"
      subtitle="Review intern applications, update status, and allocate mentors"
      navItems={ADMIN_NAV_ITEMS}
    >
      {error && (
        <Alert variant="error" className="mb-5">
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" className="mb-5">
          {success}
        </Alert>
      )}

      <FilterBar
        className="mb-5"
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search intern, email, college, or skill..."
        hasActiveFilters={hasFilters}
        onReset={resetFilters}
        filters={[
          {
            name: 'domain',
            label: 'Domains',
            value: domainFilter,
            onChange: (val) => {
              setDomainFilter(val);
              setPage(1);
            },
            options: DOMAIN_OPTIONS.map((d) => ({ value: d, label: d })),
          },
          {
            name: 'status',
            label: 'Statuses',
            value: statusFilter,
            onChange: (val) => {
              setStatusFilter(val);
              setPage(1);
            },
            options: APPLICATION_STATUS_OPTIONS.map((s) => ({
              value: s,
              label: formatStatusLabel(s),
            })),
          },
          {
            name: 'hasMentor',
            label: 'Mentor Status',
            value: mentorFilter,
            onChange: (val) => {
              setMentorFilter(val);
              setPage(1);
            },
            options: [
              { value: 'true', label: 'Assigned' },
              { value: 'false', label: 'Unassigned' },
            ],
          },
        ]}
      />

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center">
            <Spinner size="lg" label="Loading applications..." />
          </div>
        ) : applications.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={FileText}
              title="No applications submitted yet"
              description="Intern applications will appear here as soon as interns register and apply."
            />
          </div>
        ) : (
          <div className="p-4 sm:p-6">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="pb-3 pr-4">Intern</th>
                    <th className="pb-3 pr-4">Domain</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Assigned Mentor</th>
                    <th className="pb-3 pr-4">Applied</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50/70">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-slate-900">
                          {app.intern?.fullName || 'Unknown'}
                        </p>
                        <p className="text-xs text-slate-500">{app.intern?.email}</p>
                        <p className="text-xs text-slate-400">
                          {app.degree} · {app.college}
                        </p>
                      </td>
                      <td className="py-4 pr-4 font-medium text-slate-700">
                        {app.domain}
                      </td>
                      <td className="py-4 pr-4">
                        <Badge variant={STATUS_BADGE_MAP[app.status] || 'slate'}>
                          {formatStatusLabel(app.status)}
                        </Badge>
                      </td>
                      <td className="py-4 pr-4">
                        {app.assignedMentor ? (
                          <div>
                            <p className="font-medium text-slate-800">
                              {app.assignedMentor.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {app.assignedMentor.title}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="py-4 pr-4 text-xs text-slate-500">
                        {formatDate(app.createdAt)}
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openReviewModal(app)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Review
                          </Button>
                          {app.status === 'approved' && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openMentorModal(app)}
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              Mentor
                            </Button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteApp(app)}
                            aria-label="Delete application"
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </div>
        )}
      </Card>

      {/* Review Modal */}
      <Modal
        open={Boolean(reviewApp)}
        onClose={() => setReviewApp(null)}
        title="Review Application"
        description={
          reviewApp ? `${reviewApp.intern?.fullName} — ${reviewApp.domain}` : ''
        }
      >
        {reviewApp && (
          <div className="space-y-5">
            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-slate-800">Statement of Purpose</p>
              <p className="mt-1.5 whitespace-pre-line text-slate-600">
                {reviewApp.statementOfPurpose}
              </p>
              {reviewApp.skills?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {reviewApp.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
              {(reviewApp.githubUrl || reviewApp.portfolioUrl) && (
                <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
                  {reviewApp.githubUrl && (
                    <a
                      href={reviewApp.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-brand-600 hover:underline"
                    >
                      GitHub <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {reviewApp.portfolioUrl && (
                    <a
                      href={reviewApp.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-brand-600 hover:underline"
                    >
                      Portfolio <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}
            </div>

            <form onSubmit={handleSaveReview} className="space-y-4">
              <Select
                label="Application Status"
                name="status"
                value={reviewForm.status}
                onChange={(e) =>
                  setReviewForm((p) => ({ ...p, status: e.target.value }))
                }
              >
                {APPLICATION_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {formatStatusLabel(st)}
                  </option>
                ))}
              </Select>
              <Textarea
                label="Admin Notes"
                name="adminNotes"
                rows={3}
                maxLength={1000}
                placeholder="Visible to the intern as review feedback..."
                value={reviewForm.adminNotes}
                onChange={(e) =>
                  setReviewForm((p) => ({ ...p, adminNotes: e.target.value }))
                }
              />
              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  variant="secondary"
                  onClick={() => setReviewApp(null)}
                  disabled={savingReview}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingReview}>
                  {savingReview && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Decision
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>

      {/* Mentor Allocation Modal */}
      <Modal
        open={Boolean(mentorApp)}
        onClose={() => setMentorApp(null)}
        title="Allocate Mentor"
        description={
          mentorApp
            ? `Match ${mentorApp.intern?.fullName} with an active ${mentorApp.domain} mentor`
            : ''
        }
        size="md"
      >
        {mentorApp && (
          <form onSubmit={handleSaveMentor} className="space-y-4">
            {matchingMentors.length === 0 ? (
              <Alert variant="warning">
                No active mentors found for <strong>{mentorApp.domain}</strong>. Add a
                mentor on the Mentors page first.
              </Alert>
            ) : (
              <Select
                label="Select Mentor"
                name="mentorId"
                value={selectedMentorId}
                onChange={(e) => setSelectedMentorId(e.target.value)}
              >
                <option value="">— Unassigned —</option>
                {matchingMentors.map((m) => {
                  const isCurrent = mentorApp.assignedMentor?._id === m._id;
                  const full = m.availableSlots <= 0 && !isCurrent;
                  return (
                    <option key={m._id} value={m._id} disabled={full}>
                      {m.name} ({m.assignedCount}/{m.maxInterns} slots used)
                      {full ? ' — FULL' : ''}
                    </option>
                  );
                })}
              </Select>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <Button
                variant="secondary"
                onClick={() => setMentorApp(null)}
                disabled={savingMentor}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingMentor}>
                {savingMentor && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Allocation
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        open={Boolean(deleteApp)}
        onClose={() => setDeleteApp(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Application"
        description={`Delete the application submitted by ${deleteApp?.intern?.fullName || 'this intern'}? This cannot be undone.`}
      />
    </DashboardLayout>
  );
}
