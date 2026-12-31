import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import InternDashboard from './pages/intern/InternDashboard';
import MyApplicationPage from './pages/intern/MyApplicationPage';
import MyMentorPage from './pages/intern/MyMentorPage';
import MyTasksPage from './pages/intern/MyTasksPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ApplicationsPage from './pages/admin/ApplicationsPage';
import MentorsPage from './pages/admin/MentorsPage';
import TasksPage from './pages/admin/TasksPage';
import SubmissionsPage from './pages/admin/SubmissionsPage';
import ActivityLogPage from './pages/admin/ActivityLogPage';
import NotFoundPage from './pages/NotFoundPage';
import Spinner from './components/common/Spinner';

function DashboardRedirect() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Spinner size="lg" label="Redirecting..." />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <Navigate to={isAdmin ? '/admin/dashboard' : '/intern/dashboard'} replace />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardRedirect />} />

          {/* Intern Routes */}
          <Route
            path="/intern/dashboard"
            element={
              <ProtectedRoute allowedRoles={['intern']}>
                <InternDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/intern/application"
            element={
              <ProtectedRoute allowedRoles={['intern']}>
                <MyApplicationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/intern/mentor"
            element={
              <ProtectedRoute allowedRoles={['intern']}>
                <MyMentorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/intern/tasks"
            element={
              <ProtectedRoute allowedRoles={['intern']}>
                <MyTasksPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/applications"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/mentors"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MentorsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/tasks"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TasksPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/submissions"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <SubmissionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/activities"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ActivityLogPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
