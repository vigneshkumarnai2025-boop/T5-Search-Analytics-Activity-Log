import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { applicationApi, taskApi } from '../../api/portalApi';
import { getApiErrorMessage, getApiFieldErrors } from '../../api/axiosClient';
import { ADMIN_NAV_ITEMS } from '../../utils/navigation';
import {
  DOMAIN_OPTIONS,
  PRIORITY_BADGE_MAP,
  STATUS_BADGE_MAP,
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from '../../utils/constants';
import {
  formatDate,
  formatDateInput,
  formatStatusLabel,
} from '../../utils/formatters';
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

const EMPTY_FORM = {
  title: '',
  description: '',
  domain: DOMAIN_OPTIONS[0],
  assignedTo: '',
  priority: 'medium',
  dueDate: '',
  maxScore: 100,
};

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [approvedApps, setApprovedApps] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: 10 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (domainFilter) params.domain = domainFilter;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const [tasksRes, appsRes] = await Promise.all([
        taskApi.list(params),
        applicationApi.list({ status: 'approved', limit: 100 }),
      ]);
      setTasks(tasksRes.data.tasks || []);
      setMeta(tasksRes.meta || null);
      setApprovedApps(appsRes.data.applications || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, domainFilter, statusFilter, priorityFilter]);

  const hasFilters = Boolean(search || domainFilter || statusFilter || priorityFilter);
  const resetFilters = () => {
    setSearch('');
    setDomainFilter('');
    setStatusFilter('');
    setPriorityFilter('');
    setPage(1);
  };

  useEffect(() => {
    loadData(page);
  }, [page, loadData]);

  const openCreate = () => {
    setEditingTask(null);
    const first = approvedApps[0];
    setForm({
      ...EMPTY_FORM,
      assignedTo: first?.intern?._id || '',
      domain: first?.domain || DOMAIN_OPTIONS[0],
    });
    setFormError('');
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description,
      domain: task.domain,
      assignedTo: task.assignedTo?._id || '',
      priority: task.priority,
      dueDate: formatDateInput(task.dueDate),
      maxScore: task.maxScore || 100,
    });
    setFormError('');
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleInternChange = (internId) => {
    const match = approvedApps.find((a) => a.intern?._id === internId);
    setForm((prev) => ({
      ...prev,
      assignedTo: internId,
      domain: match ? match.domain : prev.domain,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (form.title.trim().length < 3) errs.title = 'Title must be at least 3 characters.';
    if (form.description.trim().length < 10) {
      errs.description = 'Description must be at least 10 characters.';
    }
    if (!form.assignedTo) errs.assignedTo = 'Please select an approved intern.';
    if (!form.dueDate) errs.dueDate = 'Due date is required.';
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSaving(true);
    setFieldErrors({});
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      domain: form.domain,
      assignedTo: form.assignedTo,
      priority: form.priority,
      dueDate: form.dueDate,
      maxScore: Number(form.maxScore) || 100,
    };

    try {
      const res = editingTask
        ? await taskApi.update(editingTask._id, payload)
        : await taskApi.create(payload);
      setSuccess(res.message || 'Task saved.');
      setModalOpen(false);
      await loadData(page);
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Failed to save task.'));
      setFieldErrors(getApiFieldErrors(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await taskApi.remove(deleteTarget._id);
      setSuccess('Task deleted.');
      setDeleteTarget(null);
      await loadData(page);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="Tasks"
      subtitle="Create and manage milestone tasks for approved interns"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {meta ? `${meta.total} task(s) assigned` : 'Task list'}
        </p>
        <Button onClick={openCreate} disabled={approvedApps.length === 0}>
          <Plus className="h-4 w-4" />
          Assign Task
        </Button>
      </div>

      {approvedApps.length === 0 && !loading && (
        <Alert variant="info" className="mb-5">
          Approve at least one intern application on the <strong>Applications</strong>{' '}
          page before assigning tasks.
        </Alert>
      )}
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
        searchPlaceholder="Search task title, description, or intern..."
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
            options: TASK_STATUS_OPTIONS.map((s) => ({
              value: s,
              label: formatStatusLabel(s),
            })),
          },
          {
            name: 'priority',
            label: 'Priorities',
            value: priorityFilter,
            onChange: (val) => {
              setPriorityFilter(val);
              setPage(1);
            },
            options: TASK_PRIORITY_OPTIONS.map((p) => ({
              value: p,
              label: formatStatusLabel(p),
            })),
          },
        ]}
      />

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <Spinner size="lg" label="Loading tasks..." />
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ClipboardList}
              title="No tasks assigned yet"
              description="Create your first milestone task to kick off an approved intern's track."
              actionLabel={approvedApps.length > 0 ? 'Assign Task' : undefined}
              onAction={approvedApps.length > 0 ? openCreate : undefined}
            />
          </div>
        ) : (
          <div className="p-4 sm:p-6">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="pb-3 pr-4">Task</th>
                    <th className="pb-3 pr-4">Assigned Intern</th>
                    <th className="pb-3 pr-4">Priority</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Due Date</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tasks.map((task) => (
                    <tr key={task._id} className="hover:bg-slate-50/70">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-slate-900">{task.title}</p>
                        <p className="text-xs text-slate-500">
                          {task.domain} · Max {task.maxScore} pts
                        </p>
                      </td>
                      <td className="py-4 pr-4">
                        <p className="font-medium text-slate-800">
                          {task.assignedTo?.fullName || 'Unknown'}
                        </p>
                        <p className="text-xs text-slate-500">{task.assignedTo?.email}</p>
                      </td>
                      <td className="py-4 pr-4">
                        <Badge variant={PRIORITY_BADGE_MAP[task.priority] || 'slate'}>
                          {formatStatusLabel(task.priority)}
                        </Badge>
                      </td>
                      <td className="py-4 pr-4">
                        <Badge variant={STATUS_BADGE_MAP[task.status] || 'slate'}>
                          {formatStatusLabel(task.status)}
                        </Badge>
                      </td>
                      <td className="py-4 pr-4 text-xs text-slate-600">
                        {formatDate(task.dueDate)}
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openEdit(task)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(task)}
                            aria-label="Delete task"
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

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Assign New Task'}
        description="Assign milestone tasks to interns with approved applications."
      >
        {formError && (
          <Alert variant="error" className="mb-4">
            {formError}
          </Alert>
        )}
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          <Input
            label="Task Title"
            name="title"
            placeholder="e.g. Build Authentication REST API"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            error={fieldErrors.title}
            required
          />

          <Select
            label="Assign To (Approved Intern)"
            name="assignedTo"
            value={form.assignedTo}
            onChange={(e) => handleInternChange(e.target.value)}
            error={fieldErrors.assignedTo}
            required
          >
            <option value="">— Select intern —</option>
            {approvedApps.map((app) => (
              <option key={app._id} value={app.intern?._id}>
                {app.intern?.fullName} ({app.domain})
              </option>
            ))}
          </Select>

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Domain"
              name="domain"
              value={form.domain}
              onChange={(e) => setForm((p) => ({ ...p, domain: e.target.value }))}
              required
            >
              {DOMAIN_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
            <Select
              label="Priority"
              name="priority"
              value={form.priority}
              onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
            >
              {TASK_PRIORITY_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {formatStatusLabel(p)}
                </option>
              ))}
            </Select>
            <Input
              label="Max Score"
              name="maxScore"
              type="number"
              min="1"
              max="1000"
              value={form.maxScore}
              onChange={(e) => setForm((p) => ({ ...p, maxScore: e.target.value }))}
            />
          </div>

          <Input
            label="Due Date"
            name="dueDate"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
            error={fieldErrors.dueDate}
            required
          />

          <Textarea
            label="Description & Acceptance Criteria"
            name="description"
            rows={4}
            maxLength={3000}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            error={fieldErrors.description}
            required
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="secondary"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingTask ? 'Save Changes' : 'Assign Task'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Task"
        description={`Delete "${deleteTarget?.title || 'this task'}" and any submissions linked to it?`}
      />
    </DashboardLayout>
  );
}
