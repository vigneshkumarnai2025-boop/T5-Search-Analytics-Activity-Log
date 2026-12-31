import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  ClipboardList,
  ExternalLink,
  Loader2,
  Play,
  Send,
} from 'lucide-react';
import { submissionApi, taskApi } from '../../api/portalApi';
import { getApiErrorMessage, getApiFieldErrors } from '../../api/axiosClient';
import { INTERN_NAV_ITEMS } from '../../utils/navigation';
import {
  PRIORITY_BADGE_MAP,
  STATUS_BADGE_MAP,
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from '../../utils/constants';
import {
  formatDate,
  formatStatusLabel,
  isOverdue,
  isValidHttpUrl,
} from '../../utils/formatters';
import { useDebounce } from '../../hooks/useDebounce';
import DashboardLayout from '../../components/layout/DashboardLayout';
import FilterBar from '../../components/common/FilterBar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';

export default function MyTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({
    totalTasks: 0,
    completedTasks: 0,
    progressPercent: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState('');
  const [startingId, setStartingId] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  // Submission modal state
  const [activeTask, setActiveTask] = useState(null);
  const [subForm, setSubForm] = useState({ repoUrl: '', liveUrl: '', notes: '' });
  const [subError, setSubError] = useState('');
  const [subFieldErrors, setSubFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const res = await taskApi.getMine(params);
      setTasks(res.data.tasks || []);
      setSummary(
        res.data.summary || {
          totalTasks: 0,
          completedTasks: 0,
          progressPercent: 0,
        }
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your tasks.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, priorityFilter]);

  const hasFilters = Boolean(search || statusFilter || priorityFilter);
  const resetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPriorityFilter('');
  };

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleStartTask = async (taskId) => {
    setStartingId(taskId);
    setFeedbackBanner('');
    setError('');
    try {
      await taskApi.startMine(taskId);
      setFeedbackBanner('Task marked as In Progress.');
      await loadTasks();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update task status.'));
    } finally {
      setStartingId('');
    }
  };

  const openSubmitModal = (task) => {
    setActiveTask(task);
    setSubForm({
      repoUrl: task.submission?.repoUrl || '',
      liveUrl: task.submission?.liveUrl || '',
      notes: task.submission?.notes || '',
    });
    setSubError('');
    setSubFieldErrors({});
  };

  const handleSubmissionSave = async (e) => {
    e.preventDefault();
    setSubError('');
    const errs = {};
    if (!subForm.repoUrl.trim() || !isValidHttpUrl(subForm.repoUrl)) {
      errs.repoUrl = 'Enter a valid GitHub / repository URL starting with https://';
    }
    if (subForm.liveUrl.trim() && !isValidHttpUrl(subForm.liveUrl)) {
      errs.liveUrl = 'Enter a valid live demo URL starting with https://';
    }
    if (Object.keys(errs).length > 0) {
      setSubFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const res = await submissionApi.submit({
        taskId: activeTask._id,
        repoUrl: subForm.repoUrl.trim(),
        liveUrl: subForm.liveUrl.trim(),
        notes: subForm.notes.trim(),
      });
      setActiveTask(null);
      setFeedbackBanner(res.message || 'Work submitted successfully.');
      await loadTasks();
    } catch (err) {
      setSubError(getApiErrorMessage(err, 'Failed to submit your work.'));
      setSubFieldErrors(getApiFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="My Tasks"
      subtitle="Start assigned milestones, submit work links, and review feedback"
      navItems={INTERN_NAV_ITEMS}
    >
      {error && (
        <Alert variant="error" className="mb-5">
          {error}
        </Alert>
      )}
      {feedbackBanner && (
        <Alert variant="success" className="mb-5">
          {feedbackBanner}
        </Alert>
      )}

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <Spinner size="lg" label="Loading tasks..." />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Progress Header */}
          <Card padding="p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-slate-900">Overall Completion</p>
                <p className="text-xs text-slate-500">
                  {summary.completedTasks} of {summary.totalTasks} tasks approved
                </p>
              </div>
              <span className="font-display text-2xl font-extrabold text-brand-600">
                {summary.progressPercent}%
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-600 to-sky-500 transition-all duration-300"
                style={{ width: `${summary.progressPercent}%` }}
              />
            </div>
          </Card>

          <FilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search your tasks..."
            hasActiveFilters={hasFilters}
            onReset={resetFilters}
            filters={[
              {
                name: 'status',
                label: 'Statuses',
                value: statusFilter,
                onChange: setStatusFilter,
                options: TASK_STATUS_OPTIONS.map((s) => ({
                  value: s,
                  label: formatStatusLabel(s),
                })),
              },
              {
                name: 'priority',
                label: 'Priorities',
                value: priorityFilter,
                onChange: setPriorityFilter,
                options: TASK_PRIORITY_OPTIONS.map((p) => ({
                  value: p,
                  label: formatStatusLabel(p),
                })),
              },
            ]}
          />

          {tasks.length === 0 ? (
            <Card>
              <EmptyState
                icon={ClipboardList}
                title="No tasks assigned yet"
                description="Once an admin approves your application and assigns tasks, you can start and submit them right here."
              />
            </Card>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                const canStart = ['pending', 'revision_requested'].includes(task.status);
                const canSubmit = task.status !== 'approved';

                return (
                  <Card key={task._id} padding="p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={STATUS_BADGE_MAP[task.status] || 'slate'}>
                            {formatStatusLabel(task.status)}
                          </Badge>
                          <Badge variant={PRIORITY_BADGE_MAP[task.priority] || 'slate'}>
                            {formatStatusLabel(task.priority)} Priority
                          </Badge>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                            <Calendar className="h-3.5 w-3.5" />
                            Due {formatDate(task.dueDate)}
                          </span>
                          {overdue && <Badge variant="rose">Overdue</Badge>}
                        </div>

                        <h3 className="mt-3 text-lg font-bold text-slate-900">
                          {task.title}
                        </h3>
                        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                          {task.description}
                        </p>

                        {task.resourceLinks?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-3">
                            {task.resourceLinks.map((link) => (
                              <a
                                key={link.url}
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
                              >
                                {link.label} <ExternalLink className="h-3 w-3" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2">
                        {canStart && (
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={startingId === task._id}
                            onClick={() => handleStartTask(task._id)}
                          >
                            {startingId === task._id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                            Start Task
                          </Button>
                        )}
                        {canSubmit && (
                          <Button size="sm" onClick={() => openSubmitModal(task)}>
                            <Send className="h-4 w-4" />
                            {task.submission ? 'Resubmit Work' : 'Submit Work'}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Linked Submission Summary */}
                    {task.submission && (
                      <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                            Latest Submission · Rev {task.submission.revision}
                          </p>
                          <div className="flex items-center gap-2">
                            {task.submission.score !== null &&
                              task.submission.score !== undefined && (
                                <Badge variant="emerald">
                                  Score: {task.submission.score} / {task.maxScore}
                                </Badge>
                              )}
                            <Badge
                              variant={STATUS_BADGE_MAP[task.submission.status] || 'slate'}
                            >
                              {formatStatusLabel(task.submission.status)}
                            </Badge>
                          </div>
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-4 text-xs font-semibold">
                          <a
                            href={task.submission.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700"
                          >
                            Repository <ExternalLink className="h-3 w-3" />
                          </a>
                          {task.submission.liveUrl && (
                            <a
                              href={task.submission.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700"
                            >
                              Live Demo <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        {task.submission.feedback && (
                          <p className="mt-2.5 text-sm text-slate-700">
                            <span className="font-semibold text-slate-900">
                              Reviewer feedback:{' '}
                            </span>
                            {task.submission.feedback}
                          </p>
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Submit Work Modal */}
      <Modal
        open={Boolean(activeTask)}
        onClose={() => setActiveTask(null)}
        title={activeTask?.submission ? 'Resubmit Task Work' : 'Submit Task Work'}
        description={activeTask?.title}
      >
        {subError && (
          <Alert variant="error" className="mb-4">
            {subError}
          </Alert>
        )}
        <form onSubmit={handleSubmissionSave} className="space-y-4" noValidate>
          <Input
            label="Repository URL"
            name="repoUrl"
            type="url"
            placeholder="https://github.com/username/project-repo"
            value={subForm.repoUrl}
            onChange={(e) => setSubForm((p) => ({ ...p, repoUrl: e.target.value }))}
            error={subFieldErrors.repoUrl}
            required
          />
          <Input
            label="Live Demo URL"
            name="liveUrl"
            type="url"
            placeholder="https://your-app.vercel.app (optional)"
            value={subForm.liveUrl}
            onChange={(e) => setSubForm((p) => ({ ...p, liveUrl: e.target.value }))}
            error={subFieldErrors.liveUrl}
          />
          <Textarea
            label="Submission Notes"
            name="notes"
            rows={4}
            maxLength={1500}
            placeholder="Summarize what you built, test credentials if any, or known limitations..."
            value={subForm.notes}
            onChange={(e) => setSubForm((p) => ({ ...p, notes: e.target.value }))}
            error={subFieldErrors.notes}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="secondary"
              onClick={() => setActiveTask(null)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {activeTask?.submission ? 'Update Submission' : 'Submit Work'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
