export const campusMetrics = [
  { label: 'Campus Academic Pulse', value: 87, unit: '/100', trend: '+4.2%', tone: 'blue' },
  { label: 'Academic Health Index', value: 82, unit: '/100', trend: '+3.1%', tone: 'green' },
  { label: 'Placement Readiness', value: 74, unit: '%', trend: '+6.8%', tone: 'indigo' },
  { label: 'Success Probability', value: 91, unit: '%', trend: '+2.4%', tone: 'emerald' },
];

export const riskMetrics = [
  { label: 'Risk Students', value: 38, detail: '12 need urgent action', tone: 'red' },
  { label: 'Burnout Risk', value: 18, detail: '5 high risk cases', tone: 'orange' },
  { label: 'Attendance Risk', value: 44, detail: 'predicted below 75%', tone: 'amber' },
  { label: 'Failure Risk', value: 11, detail: 'requires faculty review', tone: 'rose' },
];

export const trendSeries = [
  { week: 'W1', attendance: 78, performance: 72, engagement: 69, prediction: 76 },
  { week: 'W2', attendance: 81, performance: 74, engagement: 73, prediction: 79 },
  { week: 'W3', attendance: 80, performance: 77, engagement: 75, prediction: 81 },
  { week: 'W4', attendance: 84, performance: 79, engagement: 78, prediction: 84 },
  { week: 'W5', attendance: 86, performance: 82, engagement: 80, prediction: 87 },
  { week: 'W6', attendance: 88, performance: 83, engagement: 82, prediction: 89 },
];

export const alerts = [
  {
    title: 'Attendance Risk Detected',
    type: 'Attendance Alert',
    detail: 'Semester 5 attendance is predicted to fall from 81% to 72% within 20 days.',
    priority: 'High',
  },
  {
    title: 'CN Difficulty Spike',
    type: 'Performance Alert',
    detail: 'Computer Networks average marks are 56, significantly below the department baseline.',
    priority: 'High',
  },
  {
    title: 'Burnout Pattern Found',
    type: 'Burnout Alert',
    detail: '18 students show combined attendance, performance, and engagement decline.',
    priority: 'Medium',
  },
  {
    title: 'Placement Gap',
    type: 'Readiness Alert',
    detail: 'Communication skill score is limiting placement readiness for 32 students.',
    priority: 'Medium',
  },
];

export const aiInsights = [
  'Back-row engagement is 43 points lower than front-row engagement. Rotate discussion groups this week.',
  'CN is now a high-risk subject. Add one remedial session and a short practice test before the next assessment.',
  'Students with assignment completion below 70% have a 3.4x higher failure risk this semester.',
  'Raising attendance from 75% to 90% increases predicted grade from B to A for the selected student profile.',
];

export const students = [
  {
    name: 'Rahul Sharma',
    attendance: 85,
    performance: 78,
    engagement: 81,
    participation: 73,
    assignments: 86,
    learningSpeed: 88,
    health: 82,
    success: 92,
    placement: 74,
    burnout: 'Low',
    pattern: 'Consistent Performer',
    grade: 'A-',
  },
  {
    name: 'Ananya Verma',
    attendance: 92,
    performance: 88,
    engagement: 86,
    participation: 84,
    assignments: 91,
    learningSpeed: 90,
    health: 89,
    success: 95,
    placement: 82,
    burnout: 'Low',
    pattern: 'Fast Learner',
    grade: 'A',
  },
  {
    name: 'Vivek Kumar',
    attendance: 68,
    performance: 61,
    engagement: 54,
    participation: 49,
    assignments: 58,
    learningSpeed: 62,
    health: 59,
    success: 64,
    placement: 48,
    burnout: 'High',
    pattern: 'Last-Minute Learner',
    grade: 'C',
  },
];

export const subjectDifficulty = [
  { subject: 'DBMS', average: 82, difficulty: 34, risk: 'Low', suggestion: 'Maintain weekly practice sets' },
  { subject: 'OS', average: 74, difficulty: 51, risk: 'Medium', suggestion: 'Add lab-linked revision' },
  { subject: 'CN', average: 56, difficulty: 78, risk: 'High', suggestion: 'Run remedial class for subnetting and routing' },
  { subject: 'AI', average: 79, difficulty: 42, risk: 'Low', suggestion: 'Use project-based extension tasks' },
];

export const classroomHeatmap = [
  { zone: 'Front Left', engagement: 94 },
  { zone: 'Front Center', engagement: 92 },
  { zone: 'Front Right', engagement: 89 },
  { zone: 'Middle Left', engagement: 80 },
  { zone: 'Middle Center', engagement: 78 },
  { zone: 'Middle Right', engagement: 75 },
  { zone: 'Back Left', engagement: 54 },
  { zone: 'Back Center', engagement: 49 },
  { zone: 'Back Right', engagement: 52 },
];

export const moodAnalytics = [
  { mood: 'Interested', value: 62 },
  { mood: 'Happy', value: 18 },
  { mood: 'Neutral', value: 12 },
  { mood: 'Confused', value: 24 },
  { mood: 'Frustrated', value: 8 },
  { mood: 'Bored', value: 14 },
];

export const departmentMetrics = [
  { label: 'Strong Subjects', value: 'DBMS, AI' },
  { label: 'Weak Subjects', value: 'CN, OS' },
  { label: 'Top Teachers', value: '6 faculty above 85' },
  { label: 'Risk Students', value: '38 active cases' },
  { label: 'Semester Trend', value: '+7% health growth' },
  { label: 'Attendance Trend', value: '86% current average' },
];

export const facultyMetrics = [
  { label: 'Attendance Improvement', value: 84 },
  { label: 'Class Engagement', value: 79 },
  { label: 'Student Improvement', value: 81 },
  { label: 'Performance Growth', value: 86 },
];

export const academicTimeline = [
  { semester: 'Semester 1', attendance: 72, performance: 68, health: 70 },
  { semester: 'Semester 2', attendance: 81, performance: 74, health: 77 },
  { semester: 'Semester 3', attendance: 88, performance: 81, health: 84 },
  { semester: 'Semester 4', attendance: 86, performance: 83, health: 85 },
];

export const recommendations = [
  'Attend 3 extra CN classes over the next two weeks.',
  'Complete Assignment 4 and submit the DBMS lab journal.',
  'Take one 20-question practice test before Friday.',
  'Increase attendance target to 85% for the current month.',
  'Join a peer-learning group for Computer Networks.',
];

export const roleDashboards = {
  student: {
    label: 'Student',
    eyebrow: 'Student Academic Twin',
    title: 'Personal Success Dashboard',
    description: 'Your academic health, risk reasons, next best actions, and placement readiness in one focused workspace.',
    kpis: [
      { label: 'Academic Health', value: 82, unit: '/100', trend: '+3.1%', tone: 'green', icon: 'HeartPulse' },
      { label: 'Success Probability', value: 92, unit: '%', trend: '+2.4%', tone: 'blue', icon: 'Target' },
      { label: 'Burnout Risk', value: 'Low', detail: 'stable this week', tone: 'emerald', icon: 'Flame' },
      { label: 'Placement Readiness', value: 74, unit: '%', trend: '+6.8%', tone: 'indigo', icon: 'BriefcaseBusiness' },
    ],
    focus: [
      'Attendance is strong, but Computer Networks quiz trend is limiting A-grade probability.',
      'Assignment completion has the highest short-term impact on health score this week.',
      'Communication readiness is below technical readiness; add one mock interview session.',
    ],
    actions: ['Complete CN assignment backlog', 'Attend 2 practice labs', 'Attempt one placement aptitude test'],
  },
  teacher: {
    label: 'Teacher',
    eyebrow: 'Faculty Intelligence',
    title: 'Classroom Impact Dashboard',
    description: 'Class performance, difficult subjects, engagement zones, and intervention queues for the current batch.',
    kpis: [
      { label: 'Class Engagement', value: 79, unit: '/100', trend: '+5.2%', tone: 'blue', icon: 'Activity' },
      { label: 'At-Risk Students', value: 38, detail: '12 urgent', tone: 'red', icon: 'AlertTriangle' },
      { label: 'Subject Difficulty', value: 78, unit: '/100', detail: 'CN spike', tone: 'amber', icon: 'BookOpenCheck' },
      { label: 'Faculty Effectiveness', value: 86, unit: '/100', trend: '+4.4%', tone: 'green', icon: 'Presentation' },
    ],
    focus: [
      'Back-row engagement is 43 points lower than front-row engagement.',
      'Computer Networks failure risk is rising because subnetting and routing scores dropped.',
      'Silent performers need discussion prompts rather than attendance reminders.',
    ],
    actions: ['Schedule CN remedial session', 'Rotate seating groups', 'Assign peer mentors to high-risk students'],
  },
  hod: {
    label: 'Department Head',
    eyebrow: 'Department Intelligence',
    title: 'Department Health Dashboard',
    description: 'Department-wide trends, weak subjects, top faculty, cohort risks, and outcome forecasts.',
    kpis: [
      { label: 'Department Health', value: 84, unit: '/100', trend: '+7%', tone: 'blue', icon: 'Building2' },
      { label: 'Weak Subjects', value: 2, detail: 'CN, OS', tone: 'amber', icon: 'BookOpenCheck' },
      { label: 'Risk Cohorts', value: 3, detail: 'semester 5 focus', tone: 'red', icon: 'Siren' },
      { label: 'Top Teachers', value: 6, detail: 'above 85 score', tone: 'green', icon: 'Presentation' },
    ],
    focus: [
      'Semester 5 has the largest attendance-to-performance gap.',
      'CN and OS need a two-week improvement sprint before internal assessment.',
      'Placement readiness is improving, but communication readiness remains below target.',
    ],
    actions: ['Approve remedial timetable', 'Review CN assessment design', 'Launch communication lab sprint'],
  },
  admin: {
    label: 'Admin',
    eyebrow: 'Institution Operations',
    title: 'Academic Intelligence Admin Dashboard',
    description: 'Campus pulse, users, alerts, reports, analytics operations, and real-time system activity.',
    kpis: [
      { label: 'Campus Pulse', value: 87, unit: '/100', trend: '+4.2%', tone: 'blue', icon: 'RadioTower' },
      { label: 'Active Users', value: '2.4k', detail: 'students and faculty', tone: 'indigo', icon: 'Users' },
      { label: 'Open Alerts', value: 44, detail: '6 critical', tone: 'red', icon: 'BellRing' },
      { label: 'Reports Ready', value: 12, detail: 'PDF, Excel, CSV', tone: 'green', icon: 'FileText' },
    ],
    focus: [
      'Campus academic pulse is healthy, but risk alerts are concentrated in two departments.',
      'Realtime notification delivery is stable with no failed alert batches.',
      'Monthly academic health reports are ready for department review.',
    ],
    actions: ['Export monthly report', 'Review critical alerts', 'Audit user access and department mappings'],
  },
};

export const moduleGroups = [
  {
    label: 'Role Dashboards',
    modules: [
      { title: 'Student Dashboard', route: '/student-dashboard', icon: 'User', description: 'Personal academic twin and success dashboard', allowedRoles: ['student'] },
      { title: 'Teacher Dashboard', route: '/teacher-dashboard', icon: 'Presentation', description: 'Classroom impact and intervention dashboard', allowedRoles: ['teacher'] },
      { title: 'Department Head', route: '/department-dashboard', icon: 'Building2', description: 'Department health, faculty, and cohort intelligence', allowedRoles: ['department'] },
      { title: 'Admin Dashboard', route: '/admin-dashboard', icon: 'Settings', description: 'Institution operations, alerts, reports, and users', allowedRoles: ['admin'] },
    ],
  },
  {
    label: 'Command',
    modules: [
      { title: 'Department Intelligence', route: '/department-intelligence', icon: 'Building2', description: 'HOD-level academic health and risk view', allowedRoles: ['department', 'admin'] },
      { title: 'Campus Pulse', route: '/campus-pulse', icon: 'RadioTower', description: 'Single health score for the institution', allowedRoles: ['department', 'admin'] },
    ],
  },
  {
    label: 'Student Intelligence',
    modules: [
      { title: 'Academic Digital Twin', route: '/digital-twin', icon: 'Activity', description: 'Virtual academic profile for each student', allowedRoles: ['student', 'teacher', 'department'] },
      { title: 'Academic Health', route: '/academic-health', icon: 'HeartPulse', description: 'Unified score for academic condition', allowedRoles: ['student', 'teacher', 'department'] },
      { title: 'Burnout Detection', route: '/burnout', icon: 'Flame', description: 'Identify burnout before failure occurs', allowedRoles: ['student', 'teacher', 'department'] },
      { title: 'Learning Patterns', route: '/learning-patterns', icon: 'Fingerprint', description: 'Detect how each student learns', allowedRoles: ['student', 'teacher', 'department'] },
      { title: 'Academic Timeline', route: '/academic-timeline', icon: 'History', description: 'Semester-wise growth journey', allowedRoles: ['student', 'teacher', 'department'] },
    ],
  },
  {
    label: 'Prediction',
    modules: [
      { title: 'AI Prediction Engine', route: '/predictions', icon: 'Brain', description: 'Predict grades, risks, and outcomes', allowedRoles: ['student', 'teacher', 'department'] },
      { title: 'What-If Simulation', route: '/simulation', icon: 'SlidersHorizontal', description: 'Test future academic scenarios', allowedRoles: ['student', 'teacher', 'department'] },
      { title: 'Success Probability', route: '/success-probability', icon: 'Target', description: 'Long-term academic outcome prediction', allowedRoles: ['student', 'teacher', 'department'] },
      { title: 'Hidden Risk Detection', route: '/hidden-risk', icon: 'Search', description: 'Explain why risk exists', allowedRoles: ['teacher', 'department'] },
      { title: 'Early Warning System', route: '/early-warning', icon: 'Siren', description: 'Detect problems before they occur', allowedRoles: ['teacher', 'department', 'admin'] },
    ],
  },
  {
    label: 'Classroom',
    modules: [
      { title: 'Subject Difficulty', route: '/subject-difficulty', icon: 'BookOpenCheck', description: 'Identify high-risk subjects', allowedRoles: ['teacher', 'department'] },
      { title: 'Classroom Heatmap', route: '/classroom-heatmap', icon: 'Grid3X3', description: 'Visualize engagement by seating area', allowedRoles: ['teacher', 'department'] },
      { title: 'Mood Analytics', route: '/mood-analytics', icon: 'SmilePlus', description: 'Track emotional classroom trends', allowedRoles: ['teacher', 'department'] },
      { title: 'Faculty Effectiveness', route: '/faculty-effectiveness', icon: 'Presentation', description: 'Measure teaching impact', allowedRoles: ['teacher', 'department'] },
    ],
  },
  {
    label: 'Action',
    modules: [
      { title: 'AI Academic Coach', route: '/copilot', icon: 'Sparkles', description: 'Personal academic mentor', allowedRoles: ['student', 'teacher', 'department'] },
      { title: 'Placement Readiness', route: '/placement-readiness', icon: 'BriefcaseBusiness', description: 'Evaluate employability readiness', allowedRoles: ['student', 'teacher', 'department'] },
      { title: 'Recommendation Engine', route: '/recommendations', icon: 'Lightbulb', description: 'Personalized academic actions', allowedRoles: ['student', 'teacher', 'department'] },
      { title: 'Smart Intervention', route: '/interventions', icon: 'ClipboardCheck', description: 'Generate improvement plans', allowedRoles: ['teacher', 'department'] },
    ],
  },
  {
    label: 'Operations',
    modules: [
      { title: 'Alert Center', route: '/alert-center', icon: 'BellRing', description: 'Attendance, burnout, academic, placement, and risk alerts', allowedRoles: ['teacher', 'department', 'admin'] },
      { title: 'Reports', route: '/reports', icon: 'FileText', description: 'Weekly, monthly, semester, and yearly exports', allowedRoles: ['teacher', 'department', 'admin'] },
      { title: 'Admin Control', route: '/admin-control', icon: 'Settings', description: 'Students, teachers, departments, users, analytics, and settings', allowedRoles: ['admin'] },
      { title: 'Realtime Events', route: '/realtime-events', icon: 'RadioTower', description: 'Socket-based attendance, alerts, notifications, and dashboard updates', allowedRoles: ['admin'] },
    ],
  },
];

export const allModules = moduleGroups.flatMap((group) => group.modules.map((module) => ({
  ...module,
  group: group.label,
})));
