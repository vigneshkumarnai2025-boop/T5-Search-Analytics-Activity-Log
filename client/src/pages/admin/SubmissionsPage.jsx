import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Loader2,
  Trash2,
} from 'lucide-react';
import { submissionApi } from '../../api/portalApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { ADMIN_NAV_ITEMS } from '../../utils/navigation';
import {
  DOMAIN_OPTIONS,
  STATUS_BADGE_MAP,
  SUBMISSION_STATUS_OPTIONS,
} from '../../utils/constants';
import { formatDateTime, formatStatusLabel } from '../../utils/formatters';
import { useDebounce } from '../../hooks/useDebounce';
import DashboardLayout from '../../components/layout/DashboardLayout';
import FilterBar from '../../components/common/FilterBar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  // Review modal
  const [activeSub, setActiveSub] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    status: 'approved',
    score: '',
    feedback: '',
  });
  const [saving, setSaving] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSubmissions = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: 10 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (domainFilter) params.domain = domainFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await submissionApi.list(params);
      setSubmissions(res.data.submissions || []);
      setMeta(res.meta || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load submissions.'));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, domainFilter, statusFilter]);

  const hasFilters = Boolean(search || domainFilter || statusFilter);
  const resetFilters = () => {
    setSearch('');
    setDomainFilter('');
    setStatusFilter('');
    setPage(1);
  };

  useEffect(() => {
    loadSubmissions(page);
  }, [page, loadSubmissions]);

  const openReview = (sub) => {
    setActiveSub(sub);
    setReviewForm({
      status: sub.status === 'submitted' ? 'approved' : sub.status,
      score: sub.score ?? '',
      feedback: sub.feedback || '',
    });
    setError('');
    setSuccess('');
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        status: reviewForm.status,
        score: reviewForm.score === '' ? null : Number(reviewForm.score),
        feedback: reviewForm.feedback.trim(),
      };
      const res = await submissionApi.review(activeSub._id, payload);
      setSuccess(res.message || 'Review saved.');
      setActiveSub(null);
      await loadSubmissions(page);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save review.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await submissionApi.remove(deleteTarget._id);
      setSuccess('Submission deleted.');
      setDeleteTarget(null);
      await loadSubmissions(page);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete submission.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="Submissions"
      subtitle="Review intern project links, assign scores, and share feedback"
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
        searchPlaceholder="Search task, intern name, or repo URL..."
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
            options: SUBMISSION_STATUS_OPTIONS.map((s) => ({
              value: s,
              label: formatStatusLabel(s),
            })),
          },
        ]}
      />

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <Spinner size="lg" label="Loading submissions..." />
          </div>
        ) : submissions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={FileCheck2}
              title="No submissions yet"
              description="Submitted repository and demo links from interns will appear here for review."
            />
          </div>
        ) : (
          <div className="p-4 sm:p-6">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="pb-3 pr-4">Task / Intern</th>
                    <th className="pb-3 pr-4">Links</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Score</th>
                    <th className="pb-3 pr-4">Submitted</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {submissions.map((sub) => (
                    <tr key={sub._id} className="hover:bg-slate-50/70">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-slate-900">
                          {sub.task?.title || 'Task'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {sub.intern?.fullName} · Rev {sub.revision}
                        </p>
                      </td>
                      <td className="py-4 pr-4">
                        <div className="flex flex-col gap-1 text-xs font-semibold">
                          <a
                            href={sub.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-brand-600 hover:underline"
                          >
                            Repository <ExternalLink className="h-3 w-3" />
                          </a>
                          {sub.liveUrl && (
                            <a
                              href={sub.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-brand-600 hover:underline"
                            >
                              Live Demo <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        <Badge variant={STATUS_BADGE_MAP[sub.status] || 'slate'}>
                          {formatStatusLabel(sub.status)}
                        </Badge>
                      </td>
                      <td className="py-4 pr-4 font-semibold text-slate-800">
                        {sub.score !== null && sub.score !== undefined
                          ? `${sub.score} / ${sub.task?.maxScore || 100}`
                          : '—'}
                      </td>
                      <td className="py-4 pr-4 text-xs text-slate-500">
                        {formatDateTime(sub.submittedAt)}
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openReview(sub)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Review
                          </Button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(sub)}
                            aria-label="Delete submission"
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
        open={Boolean(activeSub)}
        onClose={() => setActiveSub(null)}
        title="Review Submission"
        description={
          activeSub ? `${activeSub.task?.title} — ${activeSub.intern?.fullName}` : ''
        }
      >
        {activeSub && (
          <div className="space-y-5">
            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex flex-wrap gap-4 font-semibold">
                <a
                  href={activeSub.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-brand-600 hover:underline"
                >
                  Open Repository <ExternalLink className="h-3.5 w-3.5" />
                </a>
                {activeSub.liveUrl && (
                  <a
                    href={activeSub.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-brand-600 hover:underline"
                  >
                    Open Live Demo <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              {activeSub.notes && (
                <p className="mt-3 whitespace-pre-line text-slate-600">
                  {activeSub.notes}
                </p>
              )}
            </div>

            <form onSubmit={handleSaveReview} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Decision"
                  name="status"
                  value={reviewForm.status}
                  onChange={(e) =>
                    setReviewForm((p) => ({ ...p, status: e.target.value }))
                  }
                >
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="revision_requested">Revision Requested</option>
                </Select>
                <Input
                  label={`Score (max ${activeSub.task?.maxScore || 100})`}
                  name="score"
                  type="number"
                  min="0"
                  max={activeSub.task?.maxScore || 100}
                  placeholder="Optional"
                  value={reviewForm.score}
                  onChange={(e) =>
                    setReviewForm((p) => ({ ...p, score: e.target.value }))
                  }
                />
              </div>
              <Textarea
                label="Reviewer Feedback"
                name="feedback"
                rows={4}
                maxLength={1500}
                placeholder="Share constructive notes, highlights, or required fixes..."
                value={reviewForm.feedback}
                onChange={(e) =>
                  setReviewForm((p) => ({ ...p, feedback: e.target.value }))
                }
              />
              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  variant="secondary"
                  onClick={() => setActiveSub(null)}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Review
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Submission"
        description="Delete this submission record? If the task was awaiting review, its status will revert to In Progress."
      />
    </DashboardLayout>
  );
}
