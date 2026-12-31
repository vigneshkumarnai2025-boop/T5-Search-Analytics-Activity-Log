import {
  Activity,
  ClipboardList,
  FileCheck2,
  FileText,
  LayoutDashboard,
  Users,
  UserCheck,
} from 'lucide-react';

export const INTERN_NAV_ITEMS = [
  { label: 'Overview', to: '/intern/dashboard', icon: LayoutDashboard, end: true },
  { label: 'My Application', to: '/intern/application', icon: FileText },
  { label: 'My Mentor', to: '/intern/mentor', icon: UserCheck },
  { label: 'My Tasks', to: '/intern/tasks', icon: ClipboardList },
];

export const ADMIN_NAV_ITEMS = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Applications', to: '/admin/applications', icon: FileText },
  { label: 'Mentors', to: '/admin/mentors', icon: Users },
  { label: 'Tasks', to: '/admin/tasks', icon: ClipboardList },
  { label: 'Submissions', to: '/admin/submissions', icon: FileCheck2 },
  { label: 'Activity Log', to: '/admin/activities', icon: Activity },
];
