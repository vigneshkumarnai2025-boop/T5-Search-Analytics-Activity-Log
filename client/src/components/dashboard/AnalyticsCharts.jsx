import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { formatStatusLabel } from '../../utils/formatters';
import Card from '../common/Card';
import EmptyState from '../common/EmptyState';

const STATUS_COLORS = {
  pending: '#f59e0b',
  under_review: '#0ea5e9',
  in_progress: '#6366f1',
  submitted: '#38bdf8',
  approved: '#10b981',
  rejected: '#f43f5e',
  revision_requested: '#fb7185',
};

const TOOLTIP_STYLE = {
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 8px 20px -6px rgba(15, 23, 42, 0.12)',
  fontSize: '12px',
};

export function InternTaskChart({ taskBreakdown = [] }) {
  const nonZero = taskBreakdown
    .filter((row) => row.count > 0)
    .map((row) => ({
      name: formatStatusLabel(row.status),
      value: row.count,
      color: STATUS_COLORS[row.status] || '#64748b',
    }));

  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900">Task Status Breakdown</h3>
        <p className="text-xs text-slate-500">Live distribution across your tasks</p>
      </div>
      {nonZero.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No task data yet"
          description="Your progress chart will render automatically once tasks are assigned."
        />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={nonZero}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={86}
                paddingAngle={3}
              >
                {nonZero.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}

export function AdminAnalyticsCharts({ analytics }) {
  if (!analytics) return null;

  const {
    applicationsByDomain = [],
    applicationsByStatus = [],
    monthlyApplications = [],
    mentorUtilization = [],
  } = analytics;

  const statusData = applicationsByStatus
    .filter((row) => row.count > 0)
    .map((row) => ({
      name: formatStatusLabel(row.status),
      value: row.count,
      color: STATUS_COLORS[row.status] || '#64748b',
    }));

  const hasDomainData = applicationsByDomain.some((d) => d.count > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Applications by Domain */}
      <Card>
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">Applications by Domain</h3>
          <p className="text-xs text-slate-500">Intern demand across all six tracks</p>
        </div>
        {!hasDomainData ? (
          <EmptyState
            icon={BarChart3}
            title="No applications yet"
            description="Domain bars will appear as soon as interns apply."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={applicationsByDomain} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="shortDomain" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(value) => [value, 'Applications']}
                  labelFormatter={(_label, payload) =>
                    payload?.[0]?.payload?.domain || _label
                  }
                />
                <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Application Status Donut */}
      <Card>
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">Application Status Mix</h3>
          <p className="text-xs text-slate-500">Pending, under review, approved &amp; rejected</p>
        </div>
        {statusData.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No status data yet"
            description="Review statuses will chart automatically as applications arrive."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={3}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Monthly Application Trend */}
      <Card>
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">Monthly Applications</h3>
          <p className="text-xs text-slate-500">Six-month application submission trend</p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyApplications} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="appsTrend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Area
                type="monotone"
                dataKey="count"
                name="Applications"
                stroke="#4f46e5"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#appsTrend)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Mentor Utilization */}
      <Card>
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">Mentor Capacity Load</h3>
          <p className="text-xs text-slate-500">Assigned interns vs maximum capacity</p>
        </div>
        {mentorUtilization.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No active mentors yet"
            description="Add mentors to track allocation balance across your cohort."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mentorUtilization} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  labelFormatter={(_label, payload) => {
                    const row = payload?.[0]?.payload;
                    return row ? `${row.fullName} (${row.domain})` : _label;
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="assigned" name="Assigned" fill="#0ea5e9" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Bar dataKey="capacity" name="Capacity" fill="#cbd5e1" radius={[6, 6, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
}
