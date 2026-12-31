export const NAV_LINKS = [
  { label: 'Domains', href: '#domains' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'FAQ', href: '#faq' },
];

export const HERO_METRICS = [
  { value: '1,200+', label: 'Interns Enrolled' },
  { value: '6', label: 'Career Domains' },
  { value: '45+', label: 'Industry Mentors' },
  { value: '94%', label: 'Completion Rate' },
];

export const DOMAINS = [
  {
    id: 'web-development',
    name: 'Web Development',
    icon: 'Code2',
    duration: '8 Weeks',
    level: 'Beginner–Intermediate',
    description:
      'Build full-stack MERN applications with REST APIs, authentication, and cloud deployment.',
    skills: ['React', 'Node.js', 'MongoDB', 'Tailwind'],
    accent: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  },
  {
    id: 'data-science-ai',
    name: 'Data Science & AI',
    icon: 'BrainCircuit',
    duration: '8 Weeks',
    level: 'Intermediate',
    description:
      'Work through exploratory analysis, predictive modeling, and real-world ML pipelines.',
    skills: ['Python', 'Pandas', 'Scikit-learn', 'SQL'],
    accent: 'bg-sky-50 text-sky-600 border-sky-100',
  },
  {
    id: 'ui-ux-design',
    name: 'UI/UX Design',
    icon: 'Palette',
    duration: '6 Weeks',
    level: 'Beginner Friendly',
    description:
      'Design accessible interfaces from user research and wireframes to interactive prototypes.',
    skills: ['Figma', 'Wireframing', 'Design Systems', 'Testing'],
    accent: 'bg-rose-50 text-rose-600 border-rose-100',
  },
  {
    id: 'cloud-devops',
    name: 'Cloud & DevOps',
    icon: 'Cloud',
    duration: '8 Weeks',
    level: 'Intermediate',
    description:
      'Automate CI/CD pipelines, containerize services, and deploy scalable cloud workloads.',
    skills: ['Docker', 'GitHub Actions', 'Linux', 'AWS'],
    accent: 'bg-cyan-50 text-cyan-600 border-cyan-100',
  },
  {
    id: 'cybersecurity',
    name: 'Cybersecurity',
    icon: 'ShieldCheck',
    duration: '8 Weeks',
    level: 'Intermediate',
    description:
      'Practice threat modeling, web security audits, and defensive hardening fundamentals.',
    skills: ['OWASP', 'Networking', 'SIEM', 'Auth Security'],
    accent: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    id: 'mobile-development',
    name: 'Mobile Development',
    icon: 'Smartphone',
    duration: '8 Weeks',
    level: 'Beginner–Intermediate',
    description:
      'Craft smooth cross-platform mobile apps connected to secure backend APIs.',
    skills: ['React Native', 'Expo', 'REST APIs', 'State Mgmt'],
    accent: 'bg-amber-50 text-amber-600 border-amber-100',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    icon: 'UserPlus',
    title: 'Register & Pick a Domain',
    description:
      'Create your intern account, select your preferred track, and submit your skills and portfolio details.',
  },
  {
    step: '02',
    icon: 'CheckCircle2',
    title: 'Review & Approval',
    description:
      'Program admins review your application and update your status in real time directly on your dashboard.',
  },
  {
    step: '03',
    icon: 'Users',
    title: 'Mentor Allocation',
    description:
      'Approved interns are paired with an active domain mentor who guides weekly milestones and feedback.',
  },
  {
    step: '04',
    icon: 'Rocket',
    title: 'Submit Tasks & Track Progress',
    description:
      'Complete structured tasks, submit repository and live demo links, receive scores, and monitor progress.',
  },
];

export const INTERN_BENEFITS = [
  'Single dashboard for application status, mentor info, and weekly tasks',
  'Structured project submissions with GitHub & live preview links',
  'Clear feedback, revision requests, and score tracking per task',
  'Transparent completion percentage and milestone timeline',
];

export const ADMIN_BENEFITS = [
  'Centralized approval workflow with notes and status tracking',
  'Smart mentor allocation with domain matching and capacity limits',
  'Task creation, assignment, and submission review from one workspace',
  'Live analytics charts, search filters, and full audit activity log',
];

export const PORTAL_FEATURES = [
  {
    icon: 'LayoutDashboard',
    title: 'Role-Based Dashboards',
    description:
      'Dedicated workspaces tailored for interns and program admins, protected by server-verified JWT roles.',
  },
  {
    icon: 'GitPullRequest',
    title: 'Task & Submission Workflow',
    description:
      'Assign tasks, collect repository links, request revisions, and record graded reviews seamlessly.',
  },
  {
    icon: 'BarChart3',
    title: 'Analytics & Activity Logs',
    description:
      'Track applications by domain, completion rates, mentor load, and every critical portal action.',
  },
  {
    icon: 'Lock',
    title: 'Security First',
    description:
      'Hashed passwords, strict role authorization, validated APIs, and admin accounts isolated from public signup.',
  },
];

export const FAQS = [
  {
    question: 'Who can apply through the Megthiran portal?',
    answer:
      'Students, recent graduates, and aspiring developers looking for a structured, mentor-guided internship across our six core technology domains can register and apply.',
  },
  {
    question: 'How do I know when my application is approved?',
    answer:
      'After submitting your application, you can track its live stage (Pending, Under Review, Approved, or Rejected) directly from your Intern Dashboard.',
  },
  {
    question: 'Can I update my application after submitting it?',
    answer:
      'Yes. While your application status is still Pending, you can edit your details, skills, or portfolio links before an admin begins reviewing it.',
  },
  {
    question: 'How are mentors assigned?',
    answer:
      'Once your application is approved, an admin allocates an available mentor matching your selected domain, keeping cohort capacity balanced for quality guidance.',
  },
  {
    question: 'Can someone create an Admin account from the public signup page?',
    answer:
      'No. Public registration always creates an Intern account. Admin accounts are provisioned strictly by the system team through secure server-side setup.',
  },
];

export const BADGE_VARIANTS = {
  brand: 'bg-brand-50 text-brand-700 border-brand-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  sky: 'bg-sky-50 text-sky-700 border-sky-200',
};

export const DOMAIN_OPTIONS = DOMAINS.map((d) => d.name);

export const APPLICATION_STATUS_OPTIONS = [
  'pending',
  'under_review',
  'approved',
  'rejected',
];

export const TASK_PRIORITY_OPTIONS = ['low', 'medium', 'high'];

export const TASK_STATUS_OPTIONS = [
  'pending',
  'in_progress',
  'submitted',
  'approved',
  'revision_requested',
];

export const SUBMISSION_STATUS_OPTIONS = [
  'submitted',
  'under_review',
  'approved',
  'revision_requested',
];

export const STATUS_BADGE_MAP = {
  pending: 'amber',
  under_review: 'sky',
  in_progress: 'brand',
  submitted: 'sky',
  approved: 'emerald',
  rejected: 'rose',
  revision_requested: 'rose',
};

export const PRIORITY_BADGE_MAP = {
  low: 'slate',
  medium: 'amber',
  high: 'rose',
};
