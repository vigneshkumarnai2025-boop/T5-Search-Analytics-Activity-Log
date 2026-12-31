import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, FileText, Loader2, Save, Send } from 'lucide-react';
import { applicationApi } from '../../api/portalApi';
import { getApiErrorMessage, getApiFieldErrors } from '../../api/axiosClient';
import { INTERN_NAV_ITEMS } from '../../utils/navigation';
import { DOMAIN_OPTIONS, STATUS_BADGE_MAP } from '../../utils/constants';
import { formatDateTime, formatStatusLabel, isValidHttpUrl } from '../../utils/formatters';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';

const EMPTY_FORM = {
  domain: DOMAIN_OPTIONS[0],
  college: '',
  degree: '',
  graduationYear: new Date().getFullYear() + 1,
  skills: '',
  githubUrl: '',
  portfolioUrl: '',
  statementOfPurpose: '',
};

export default function MyApplicationPage() {
  const [application, setApplication] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const loadApplication = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await applicationApi.getMine();
      const app = res.data.application;
      setApplication(app);
      if (app) {
        setForm({
          domain: app.domain,
          college: app.college,
          degree: app.degree,
          graduationYear: app.graduationYear,
          skills: (app.skills || []).join(', '),
          githubUrl: app.githubUrl || '',
          portfolioUrl: app.portfolioUrl || '',
          statementOfPurpose: app.statementOfPurpose || '',
        });
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your application.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplication();
  }, [loadApplication]);

  const isReadOnly = Boolean(application && application.status !== 'pending');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (error) setError('');
    if (success) setSuccess('');
  };

  const validateClient = () => {
    const errs = {};
    if (form.college.trim().length < 2) errs.college = 'College name is required.';
    if (form.degree.trim().length < 2) errs.degree = 'Degree / program is required.';
    const yr = Number(form.graduationYear);
    if (!Number.isInteger(yr) || yr < 2020 || yr > 2035) {
      errs.graduationYear = 'Enter a graduation year between 2020 and 2035.';
    }
    if (!isValidHttpUrl(form.githubUrl)) {
      errs.githubUrl = 'Include a valid http(s) URL.';
    }
    if (!isValidHttpUrl(form.portfolioUrl)) {
      errs.portfolioUrl = 'Include a valid http(s) URL.';
    }
    if (form.statementOfPurpose.trim().length < 50) {
      errs.statementOfPurpose = 'Please write at least 50 characters.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setError('Please fix the highlighted fields.');
      return;
    }

    setFieldErrors({});
    setSaving(true);
    const payload = {
      domain: form.domain,
      college: form.college.trim(),
      degree: form.degree.trim(),
      graduationYear: Number(form.graduationYear),
      skills: form.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      githubUrl: form.githubUrl.trim(),
      portfolioUrl: form.portfolioUrl.trim(),
      statementOfPurpose: form.statementOfPurpose.trim(),
    };

    try {
      const res = application
        ? await applicationApi.updateMine(payload)
        : await applicationApi.submit(payload);
      setApplication(res.data.application);
      setSuccess(
        application
          ? 'Your pending application has been updated.'
          : 'Application submitted successfully! Track your review status here.'
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save application.'));
      setFieldErrors(getApiFieldErrors(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="My Application"
      subtitle="Choose your domain and track your application review status"
      navItems={INTERN_NAV_ITEMS}
    >
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <Spinner size="lg" label="Loading application..." />
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Status Summary Card */}
          {application && (
            <Card padding="p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {application.domain} Track
                    </p>
                    <p className="text-xs text-slate-500">
                      Submitted {formatDateTime(application.createdAt)}
                      {application.reviewedAt &&
                        ` · Reviewed ${formatDateTime(application.reviewedAt)}`}
                    </p>
                  </div>
                </div>
                <Badge variant={STATUS_BADGE_MAP[application.status] || 'slate'}>
                  {formatStatusLabel(application.status)}
                </Badge>
              </div>

              {application.adminNotes && (
                <Alert
                  variant={application.status === 'rejected' ? 'warning' : 'info'}
                  title="Admin Feedback"
                  className="mt-4"
                >
                  {application.adminNotes}
                </Alert>
              )}

              {isReadOnly && (
                <p className="mt-3 text-xs text-slate-500">
                  Applications are locked for editing once review has started.
                </p>
              )}
            </Card>
          )}

          <Card padding="p-6 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900">
              {application ? 'Application Details' : 'Submit Internship Application'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {application
                ? isReadOnly
                  ? 'Viewing your submitted application record.'
                  : 'You can edit your details while status remains Pending.'
                : 'Complete the form below to apply for your preferred Megthiran track.'}
            </p>

            {error && (
              <Alert variant="error" className="mt-5">
                {error}
              </Alert>
            )}
            {success && (
              <Alert variant="success" className="mt-5">
                {success}
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <Select
                label="Preferred Domain"
                name="domain"
                value={form.domain}
                onChange={handleChange}
                error={fieldErrors.domain}
                disabled={isReadOnly}
                required
              >
                {DOMAIN_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="College / University"
                  name="college"
                  placeholder="e.g. Anna University"
                  value={form.college}
                  onChange={handleChange}
                  error={fieldErrors.college}
                  disabled={isReadOnly}
                  required
                />
                <Input
                  label="Degree / Program"
                  name="degree"
                  placeholder="e.g. B.Tech Computer Science"
                  value={form.degree}
                  onChange={handleChange}
                  error={fieldErrors.degree}
                  disabled={isReadOnly}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Graduation Year"
                  name="graduationYear"
                  type="number"
                  min="2020"
                  max="2035"
                  value={form.graduationYear}
                  onChange={handleChange}
                  error={fieldErrors.graduationYear}
                  disabled={isReadOnly}
                  required
                />
                <Input
                  label="Key Skills"
                  name="skills"
                  placeholder="React, Node.js, MongoDB, Git"
                  helperText="Separate skills with commas"
                  value={form.skills}
                  onChange={handleChange}
                  error={fieldErrors.skills}
                  disabled={isReadOnly}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="GitHub URL"
                  name="githubUrl"
                  type="url"
                  placeholder="https://github.com/username"
                  value={form.githubUrl}
                  onChange={handleChange}
                  error={fieldErrors.githubUrl}
                  disabled={isReadOnly}
                />
                <Input
                  label="Portfolio / LinkedIn URL"
                  name="portfolioUrl"
                  type="url"
                  placeholder="https://yourportfolio.dev"
                  value={form.portfolioUrl}
                  onChange={handleChange}
                  error={fieldErrors.portfolioUrl}
                  disabled={isReadOnly}
                />
              </div>

              {isReadOnly && (application.githubUrl || application.portfolioUrl) && (
                <div className="flex flex-wrap gap-3 text-sm">
                  {application.githubUrl && (
                    <a
                      href={application.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700"
                    >
                      GitHub <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {application.portfolioUrl && (
                    <a
                      href={application.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700"
                    >
                      Portfolio <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}

              <Textarea
                label="Statement of Purpose"
                name="statementOfPurpose"
                rows={5}
                maxLength={1500}
                placeholder="Tell us why you chose this domain, what you've built so far, and what you hope to learn (minimum 50 characters)..."
                value={form.statementOfPurpose}
                onChange={handleChange}
                error={fieldErrors.statementOfPurpose}
                disabled={isReadOnly}
                required
              />

              {!isReadOnly && (
                <div className="flex justify-end pt-2">
                  <Button type="submit" size="lg" disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : application ? (
                      <>
                        <Save className="h-4 w-4" />
                        Update Application
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit Application
                      </>
                    )}
                  </Button>
                </div>
              )}
            </form>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
