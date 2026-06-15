import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './routes/ProtectedRoute';
import AppShell from './components/AppShell';
import { allModules } from './data/academicIntelligence';
import { ROLE_OPTIONS } from './constants/roles';

const Register = lazy(() => import('./pages/Auth/Register'));
const Login = lazy(() => import('./pages/Auth/Login'));
const VerifyRegisterOtp = lazy(() => import('./pages/Auth/VerifyRegisterOtp'));
const VerifyLoginOtp = lazy(() => import('./pages/Auth/VerifyLoginOtp'));
const ForgotPassword = lazy(() => import('./pages/Auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/Auth/ResetPassword'));
const Landing = lazy(() => import('./pages/Landing'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'));
const DepartmentDashboard = lazy(() => import('./pages/DepartmentDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const ModulePage = lazy(() => import('./pages/ModulePage'));

const roleDashboardRoutes = new Set([
  '/student-dashboard',
  '/teacher-dashboard',
  '/department-dashboard',
  '/admin-dashboard',
]);

const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center">
    <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-blue-600" />
  </div>
);

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Navigate to="/student/login" replace />} />
        <Route path="/register" element={<Navigate to="/student/register" replace />} />
        {ROLE_OPTIONS.map((role) => (
          <Route
            key={`${role}-login`}
            path={`/${role}/login`}
            element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login role={role} />}
          />
        ))}
        {ROLE_OPTIONS.map((role) => (
          <Route
            key={`${role}-register`}
            path={`/${role}/register`}
            element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register role={role} />}
          />
        ))}
        <Route path="/verify-register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <VerifyRegisterOtp />} />
        <Route path="/verify-login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <VerifyLoginOtp />} />
        <Route path="/forgot-password" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <ForgotPassword />} />
        <Route path="/reset-password" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/student-dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
            <Route path="/teacher-dashboard" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
            <Route path="/department-dashboard" element={<ProtectedRoute allowedRoles={['department']}><DepartmentDashboard /></ProtectedRoute>} />
            <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<Profile />} />
            {allModules
              .filter((module) => module.route !== '/dashboard' && !roleDashboardRoutes.has(module.route))
              .map((module) => (
                <Route
                  key={module.route}
                  path={module.route}
                  element={<ProtectedRoute allowedRoles={module.allowedRoles}><ModulePage /></ProtectedRoute>}
                />
              ))}
          </Route>
        </Route>

        <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/'} replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
