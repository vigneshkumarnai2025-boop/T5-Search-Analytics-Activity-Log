import { useCallback, useEffect, useState } from 'react';
import { activityApi } from '../../api/portalApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { ADMIN_NAV_ITEMS } from '../../utils/navigation';
import { useDebounce } from '../../hooks/useDebounce';
import DashboardLayout from '../../components/layout/DashboardLayout';
import FilterBar from '../../components/common/FilterBar';
import Card from '../../components/common/Card';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import Pagination from '../../components/common/Pagination';
import ActivityFeed from '../../components/dashboard/ActivityFeed';

const ENTITY_OPTIONS = ['User', 'Application', 'Mentor', 'Task', 'Submission'].map(
  (v) => ({ value: v, label: v })
);

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin' },
  { value: 'intern', label: 'Intern' },
  { value: 'system', label: 'System' },
];

export default function ActivityLogPage() {
  const [activities, setActivities] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState('');
  const [actorRole, setActorRole] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 15 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (entityType) params.entityType = entityType;
      if (actorRole) params.actorRole = actorRole;
      if (fromDate) params.from = fromDate;
      if (toDate) params.to = toDate;

      const res = await activityApi.list(params);
      setActivities(res.data.activities || []);
      setMeta(res.meta || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load activity log.'));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, entityType, actorRole, fromDate, toDate]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const handleReset = () => {
    setSearch('');
    setEntityType('');
    setActorRole('');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    search || entityType || actorRole || fromDate || toDate
  );

  return (
    <DashboardLayout
      title="Activity Log"
      subtitle="Audit trail of registrations, application reviews, allocations, tasks, and submissions"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="space-y-4">
        <FilterBar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search activity summary or action..."
          hasActiveFilters={hasActiveFilters}
          onReset={handleReset}
          filters={[
            {
              name: 'entityType',
              label: 'Entities',
              value: entityType,
              onChange: (val) => {
                setEntityType(val);
                setPage(1);
              },
              options: ENTITY_OPTIONS,
            },
            {
              name: 'actorRole',
              label: 'Roles',
              value: actorRole,
              onChange: (val) => {
                setActorRole(val);
                setPage(1);
              },
              options: ROLE_OPTIONS,
            },
          ]}
        />

        {/* Optional Date Range */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <label className="flex items-center gap-2">
            From:
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </label>
          <label className="flex items-center gap-2">
            To:
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </label>
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        <Card>
          {loading ? (
            <div className="flex min-h-[260px] items-center justify-center">
              <Spinner size="lg" label="Loading audit log..." />
            </div>
          ) : (
            <>
              <ActivityFeed
                activities={activities}
                emptyTitle={
                  hasActiveFilters ? 'No matching events' : 'No activity recorded yet'
                }
                emptyDescription={
                  hasActiveFilters
                    ? 'Try adjusting your search or filter criteria.'
                    : 'Portal actions will be recorded here automatically.'
                }
              />
              <Pagination meta={meta} onPageChange={setPage} />
            </>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
