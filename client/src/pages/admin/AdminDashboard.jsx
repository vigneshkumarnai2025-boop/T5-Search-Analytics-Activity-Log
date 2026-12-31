import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  ClipboardList,
  FileCheck2,
  FileText,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { activityApi, analyticsApi } from '../../api/portalApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { ADMIN_NAV_ITEMS } from '../../utils/navigation';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import { AdminAnalyticsCharts } from '../../components/dashboard/AnalyticsCharts';
import ActivityFeed from '../../components/dashboard/ActivityFeed';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [analyticsRes, activityRes] = await Promise.all([
        analyticsApi.getAdmin(),
        activityApi.list({ limit: 8 }),
      ]);
      setAnalytics(analyticsRes.data);
      setActivities(activityRes.data.activities || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin analytics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const kpis = analytics?.kpis || {};

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Cohort KPIs, analytics charts, and live portal activity"
      navItems={ADMIN_NAV_ITEMS}
    >
      {/* Banner */}
      <Card padding="p-6 sm:p-7" className="border-slate-800 bg-slate-900 text-white">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Badge className="border-sky-400/30 bg-sky-500/15 text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Analytics Console
            </Badge>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Hello, {user?.fullName || 'Admin'}
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              {kpis.pendingApplications > 0 || kpis.pendingSubmissions > 0
                ? `You have ${kpis.pendingApplications || 0} pending application(s) and ${kpis.pendingSubmissions || 0} submission(s) waiting for review.`
                : 'Everything is caught up! Monitor cohort distribution and activity below.'}
            </p>
          </div>
          <Button
            to="/admin/applications"
            className="shrink-0 bg-brand-600 text-white hover:bg-brand-500"
          >
            Review Queue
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
        <div className="flex min-h-[280px] items-center justify-center">
          <Spinner size="lg" label="Loading analytics & activity..." />
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* KPI Row */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Applications"
              value={kpis.totalApplications || 0}
              subtext={`${kpis.approvedApplications || 0} approved`}
              icon={FileText}
              accentClass="bg-brand-50 text-brand-600 ring-brand-100"
            />
            <StatCard
              label="Active Mentors"
              value={kpis.activeMentors || 0}
              subtext="Across 6 domains"
              icon={Users}
              accentClass="bg-sky-50 text-sky-600 ring-sky-100"
            />
            <StatCard
              label="Assigned Tasks"
              value={kpis.totalTasks || 0}
              subtext={`${kpis.completedTasks || 0} approved`}
              icon={ClipboardList}
              accentClass="bg-amber-50 text-amber-600 ring-amber-100"
            />
            <StatCard
              label="Pending Reviews"
              value={kpis.pendingSubmissions || 0}
              subtext="Submissions queued"
              icon={FileCheck2}
              accentClass="bg-rose-50 text-rose-600 ring-rose-100"
            />
            <StatCard
              label="Avg Review Score"
              value={kpis.avgReviewScore !== null && kpis.avgReviewScore !== undefined ? `${kpis.avgReviewScore}` : '—'}
              subtext="Graded submissions"
              icon={Award}
              accentClass="bg-emerald-50 text-emerald-600 ring-emerald-100"
            />
          </div>

          {/* Analytics Charts */}
          <AdminAnalyticsCharts analytics={analytics} />

          {/* Recent Activity Feed */}
          <Card>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Recent Activity
                </h3>
                <p className="text-xs text-slate-500">Latest actions across the portal</p>
              </div>
              <Button to="/admin/activities" variant="secondary" size="sm">
                Full Audit Log
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <ActivityFeed activities={activities} compact />
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
