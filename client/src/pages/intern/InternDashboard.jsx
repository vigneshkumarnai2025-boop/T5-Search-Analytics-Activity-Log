import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  FileText,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { activityApi, analyticsApi, applicationApi, taskApi } from '../../api/portalApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { INTERN_NAV_ITEMS } from '../../utils/navigation';
import { STATUS_BADGE_MAP } from '../../utils/constants';
import { formatDate, formatStatusLabel } from '../../utils/formatters';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import { InternTaskChart } from '../../components/dashboard/AnalyticsCharts';
import ActivityFeed from '../../components/dashboard/ActivityFeed';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';

export default function InternDashboard() {
  const { user } = useAuth();
  const firstName = user?.fullName?.split(' ')[0] || 'Intern';

  const [application, setApplication] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [appRes, taskRes, analyticsRes, activityRes] = await Promise.all([
        applicationApi.getMine(),
        taskApi.getMine(),
        analyticsApi.getIntern(),
        activityApi.getMine({ limit: 6 }),
      ]);
      setApplication(appRes.data.application);
      setTasks(taskRes.data.tasks || []);
      setAnalytics(analyticsRes.data);
      setActivities(activityRes.data.activities || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your dashboard overview.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const kpis = analytics?.kpis || {};
  const appStatusLabel = application
    ? formatStatusLabel(application.status)
    : 'Not Submitted';

  return (
    <DashboardLayout
      title="Intern Dashboard"
      subtitle="Track your application, mentor, tasks, analytics, and recent activity"
      navItems={INTERN_NAV_ITEMS}
    >
      {/* Welcome Banner */}
      <Card
        padding="p-6 sm:p-7"
        className="border-brand-100 bg-gradient-to-r from-brand-600 to-indigo-700 text-white"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Badge className="border-white/25 bg-white/15 text-white">
              Intern Workspace
            </Badge>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome, {firstName}!
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-brand-100">
              {!application
                ? 'Submit your internship application and choose your preferred domain to get started.'
                : application.status === 'approved'
                  ? `You are enrolled in the ${application.domain} track. Stay on top of your weekly tasks below.`
                  : `Your ${application.domain} application is currently ${appStatusLabel.toLowerCase()}.`}
            </p>
          </div>
          <Button
            to={!application ? '/intern/application' : '/intern/tasks'}
            className="shrink-0 bg-white text-brand-700 hover:bg-brand-50"
          >
            {!application ? 'Submit Application' : 'View My Tasks'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Card>

      {error && (
        <Alert variant="error" className="mt-6">
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <Spinner size="lg" label="Loading your dashboard..." />
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Application Status"
              value={appStatusLabel}
              subtext={application?.domain || 'Choose a domain'}
              icon={FileText}
              accentClass="bg-amber-50 text-amber-600 ring-amber-100"
            />
            <StatCard
              label="Tasks Completed"
              value={`${kpis.completedTasks || 0} / ${kpis.totalTasks || 0}`}
              subtext="Approved milestones"
              icon={CheckCircle2}
              accentClass="bg-emerald-50 text-emerald-600 ring-emerald-100"
            />
            <StatCard
              label="Progress"
              value={`${kpis.completionPercent || 0}%`}
              subtext={kpis.mentorName ? `Mentor: ${kpis.mentorName}` : 'Mentor pending'}
              icon={TrendingUp}
              accentClass="bg-brand-50 text-brand-600 ring-brand-100"
            />
            <StatCard
              label="Average Score"
              value={kpis.avgScore !== null && kpis.avgScore !== undefined ? `${kpis.avgScore}` : '—'}
              subtext={`${kpis.gradedCount || 0} graded submission(s)`}
              icon={Award}
              accentClass="bg-sky-50 text-sky-600 ring-sky-100"
            />
          </div>

          {/* Chart & Recent Tasks */}
          <div className="grid gap-6 lg:grid-cols-2">
            <InternTaskChart taskBreakdown={analytics?.taskBreakdown || []} />

            <Card>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Upcoming Tasks</h3>
                <Button to="/intern/tasks" variant="ghost" size="sm">
                  View All
                </Button>
              </div>
              {tasks.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No tasks assigned yet"
                  description="Once approved, your domain milestones will appear here."
                />
              ) : (
                <div className="space-y-3">
                  {tasks.slice(0, 4).map((task) => (
                    <div
                      key={task._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          Due {formatDate(task.dueDate)}
                        </p>
                      </div>
                      <Badge variant={STATUS_BADGE_MAP[task.status] || 'slate'}>
                        {formatStatusLabel(task.status)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Activity Feed */}
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Your Recent Activity</h3>
              {application?.assignedMentor && (
                <Button to="/intern/mentor" variant="ghost" size="sm">
                  <UserCheck className="h-4 w-4" />
                  Mentor Info
                </Button>
              )}
            </div>
            <ActivityFeed
              activities={activities}
              compact
              emptyTitle="No activity yet"
              emptyDescription="Your application, task updates, and reviews will appear here."
            />
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
