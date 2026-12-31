import {
  Activity,
  CheckCircle2,
  ClipboardList,
  FileText,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';
import Badge from '../common/Badge';
import EmptyState from '../common/EmptyState';

function getActionMeta(action = '') {
  if (action.includes('DELETED')) {
    return { icon: Trash2, style: 'bg-rose-50 text-rose-600' };
  }
  if (action.includes('USER_REGISTERED')) {
    return { icon: UserPlus, style: 'bg-emerald-50 text-emerald-600' };
  }
  if (action.includes('MENTOR')) {
    return { icon: Users, style: 'bg-sky-50 text-sky-600' };
  }
  if (action.includes('TASK')) {
    return { icon: ClipboardList, style: 'bg-amber-50 text-amber-600' };
  }
  if (action.includes('SUBMISSION')) {
    return { icon: CheckCircle2, style: 'bg-brand-50 text-brand-600' };
  }
  if (action.includes('APPLICATION')) {
    return { icon: FileText, style: 'bg-indigo-50 text-indigo-600' };
  }
  return { icon: Activity, style: 'bg-slate-100 text-slate-600' };
}

export default function ActivityFeed({
  activities = [],
  emptyTitle = 'No recent activity',
  emptyDescription = 'Key actions like registrations, approvals, and submissions will appear here.',
  compact = false,
}) {
  if (!activities.length) {
    return (
      <EmptyState
        icon={Activity}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <ul className="divide-y divide-slate-100">
      {activities.map((item) => {
        const { icon: Icon, style } = getActionMeta(item.action);
        return (
          <li
            key={item._id}
            className={`flex items-start gap-3.5 ${compact ? 'py-3' : 'py-4'}`}
          >
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style}`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-800">{item.summary}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{formatDateTime(item.createdAt)}</span>
                <span>·</span>
                <Badge
                  variant={item.actorRole === 'admin' ? 'sky' : 'slate'}
                  className="px-2 py-0.5 text-[10px] uppercase"
                >
                  {item.actorRole}
                </Badge>
                {!compact && (
                  <span className="font-mono text-[11px] text-slate-400">
                    {item.action}
                  </span>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
