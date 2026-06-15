export const ROLE_OPTIONS = ['student', 'teacher', 'department', 'admin']
export const PRE_APPROVED_ROLES = ['teacher', 'department', 'admin']

export const ROLE_CONFIG = {
  student: {
    label: 'Student',
    loginPath: '/student/login',
    registerPath: '/student/register',
    dashboardPath: '/student-dashboard',
    note: 'For students only. Teacher, department, and admin accounts cannot enter here.',
  },
  teacher: {
    label: 'Teacher',
    loginPath: '/teacher/login',
    registerPath: '/teacher/register',
    dashboardPath: '/teacher-dashboard',
    note: 'For teacher accounts already added by the institution. Student, department, and admin accounts are blocked here.',
  },
  department: {
    label: 'Department',
    loginPath: '/department/login',
    registerPath: '/department/register',
    dashboardPath: '/department-dashboard',
    note: 'For department/HOD accounts already added by the institution. Students, teachers, and admins are blocked here.',
  },
  admin: {
    label: 'Admin',
    loginPath: '/admin/login',
    registerPath: '/admin/register',
    dashboardPath: '/admin-dashboard',
    note: 'For the institution admin account already added in the database. Student, teacher, and department accounts are blocked here.',
  },
}

export const normalizeRole = (role) => {
  const value = String(role || '').toLowerCase().replace(/\s+/g, '')
  if (value.includes('admin')) return 'admin'
  if (value.includes('hod') || value.includes('head') || value.includes('department')) return 'department'
  if (value.includes('teacher') || value.includes('faculty')) return 'teacher'
  return 'student'
}

export const getRoleConfig = (role) => ROLE_CONFIG[normalizeRole(role)]

export const getDashboardRoute = (role) => getRoleConfig(role).dashboardPath
