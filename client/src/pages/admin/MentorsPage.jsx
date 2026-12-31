import { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { mentorApi } from '../../api/portalApi';
import { getApiErrorMessage, getApiFieldErrors } from '../../api/axiosClient';
import { ADMIN_NAV_ITEMS } from '../../utils/navigation';
import { DOMAIN_OPTIONS } from '../../utils/constants';
import { isValidHttpUrl } from '../../utils/formatters';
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
  name: '',
  email: '',
  domain: DOMAIN_OPTIONS[0],
  title: '',
  company: 'Megthiran',
  bio: '',
  linkedinUrl: '',
  maxInterns: 5,
  isActive: true,
};

export default function MentorsPage() {
  const [mentors, setMentors] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  // Create/Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMentor, setEditingMentor] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMentors = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: 10 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (domainFilter) params.domain = domainFilter;
      if (activeFilter) params.isActive = activeFilter;

      const res = await mentorApi.list(params);
      setMentors(res.data.mentors || []);
      setMeta(res.meta || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load mentors.'));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, domainFilter, activeFilter]);

  const hasFilters = Boolean(search || domainFilter || activeFilter);
  const resetFilters = () => {
    setSearch('');
    setDomainFilter('');
    setActiveFilter('');
    setPage(1);
  };

  useEffect(() => {
    loadMentors(page);
  }, [page, loadMentors]);

  const openCreate = () => {
    setEditingMentor(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (mentor) => {
    setEditingMentor(mentor);
    setForm({
      name: mentor.name,
      email: mentor.email,
      domain: mentor.domain,
      title: mentor.title,
      company: mentor.company || 'Megthiran',
      bio: mentor.bio || '',
      linkedinUrl: mentor.linkedinUrl || '',
      maxInterns: mentor.maxInterns,
      isActive: mentor.isActive,
    });
    setFormError('');
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Name is required.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Valid email is required.';
    if (form.title.trim().length < 2) errs.title = 'Title is required.';
    if (!isValidHttpUrl(form.linkedinUrl)) errs.linkedinUrl = 'Enter a valid http(s) URL.';
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSaving(true);
    setFieldErrors({});
    const payload = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      title: form.title.trim(),
      company: form.company.trim(),
      bio: form.bio.trim(),
      linkedinUrl: form.linkedinUrl.trim(),
      maxInterns: Number(form.maxInterns),
    };

    try {
      const res = editingMentor
        ? await mentorApi.update(editingMentor._id, payload)
        : await mentorApi.create(payload);
      setSuccess(res.message || 'Mentor saved.');
      setModalOpen(false);
      await loadMentors(page);
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Failed to save mentor.'));
      setFieldErrors(getApiFieldErrors(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await mentorApi.remove(deleteTarget._id);
      setSuccess('Mentor deleted.');
      setDeleteTarget(null);
      await loadMentors(page);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to delete mentor.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="Mentors"
      subtitle="Add domain mentors, configure capacities, and monitor active load"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {meta ? `${meta.total} mentor(s) in directory` : 'Mentor directory'}
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Mentor
        </Button>
      </div>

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
        searchPlaceholder="Search mentor name, email, title, or company..."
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
            name: 'isActive',
            label: 'Availability',
            value: activeFilter,
            onChange: (val) => {
              setActiveFilter(val);
              setPage(1);
            },
            options: [
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
            ],
          },
        ]}
      />

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <Spinner size="lg" label="Loading mentors..." />
          </div>
        ) : mentors.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="No mentors yet"
              description="Add your first domain mentor or run `npm run seed:mentors` on the backend to load sample profiles."
              actionLabel="Add Mentor"
              onAction={openCreate}
            />
          </div>
        ) : (
          <div className="p-4 sm:p-6">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="pb-3 pr-4">Mentor</th>
                    <th className="pb-3 pr-4">Domain</th>
                    <th className="pb-3 pr-4">Load</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mentors.map((mentor) => (
                    <tr key={mentor._id} className="hover:bg-slate-50/70">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-slate-900">{mentor.name}</p>
                        <p className="text-xs text-slate-500">
                          {mentor.title} · {mentor.company}
                        </p>
                        <p className="text-xs text-slate-400">{mentor.email}</p>
                      </td>
                      <td className="py-4 pr-4">
                        <Badge variant="brand">{mentor.domain}</Badge>
                      </td>
                      <td className="py-4 pr-4 font-medium text-slate-700">
                        {mentor.assignedCount} / {mentor.maxInterns}{' '}
                        <span className="text-xs font-normal text-slate-400">
                          ({mentor.availableSlots} open)
                        </span>
                      </td>
                      <td className="py-4 pr-4">
                        <Badge variant={mentor.isActive ? 'emerald' : 'slate'}>
                          {mentor.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openEdit(mentor)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(mentor)}
                            aria-label="Delete mentor"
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
        title={editingMentor ? 'Edit Mentor' : 'Add Mentor'}
        description="Mentors are matched to approved interns within the same domain."
      >
        {formError && (
          <Alert variant="error" className="mb-4">
            {formError}
          </Alert>
        )}
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              name="name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              error={fieldErrors.name}
              required
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              error={fieldErrors.email}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
            <Input
              label="Job Title"
              name="title"
              placeholder="e.g. Senior Backend Engineer"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              error={fieldErrors.title}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Company"
              name="company"
              value={form.company}
              onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
            />
            <Input
              label="Max Interns Capacity"
              name="maxInterns"
              type="number"
              min="1"
              max="50"
              value={form.maxInterns}
              onChange={(e) => setForm((p) => ({ ...p, maxInterns: e.target.value }))}
              error={fieldErrors.maxInterns}
              required
            />
          </div>

          <Input
            label="LinkedIn URL"
            name="linkedinUrl"
            type="url"
            placeholder="https://linkedin.com/in/..."
            value={form.linkedinUrl}
            onChange={(e) => setForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
            error={fieldErrors.linkedinUrl}
          />

          <Textarea
            label="Short Bio"
            name="bio"
            rows={3}
            maxLength={600}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
          />

          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Active (available for new intern allocations)
          </label>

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
              {editingMentor ? 'Save Changes' : 'Create Mentor'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Mentor"
        description={`Remove ${deleteTarget?.name || 'this mentor'}? Note: mentors with currently assigned interns cannot be deleted.`}
      />
    </DashboardLayout>
  );
}
