import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Notifications from './pages/Notifications';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import Analytics from './pages/Analytics';
import ManageStudents from './pages/ManageStudents';
import ManageTeachers from './pages/ManageTeachers';
import Assignments from './pages/Assignments';
import Reports from './pages/Reports';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Navbar from './components/Navbar.jsx';

function App() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-28">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/notifications" element={<ProtectedRoute roles={['admin','teacher','student']}><Notifications /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute roles={['admin']}><ManageStudents /></ProtectedRoute>} />
          <Route path="/admin/teachers" element={<ProtectedRoute roles={['admin']}><ManageTeachers /></ProtectedRoute>} />
          <Route path="/teacher" element={<ProtectedRoute roles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/teacher/assignments" element={<ProtectedRoute roles={['teacher']}><Assignments /></ProtectedRoute>} />
          <Route path="/teacher/preview-student-assignments" element={<ProtectedRoute roles={['teacher']}><Assignments previewStudentView /></ProtectedRoute>} />
          <Route path="/student/assignments" element={<ProtectedRoute roles={['student']}><Assignments /></ProtectedRoute>} />
          <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute roles={['admin','teacher']}><Analytics /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute roles={['admin','teacher']}><Reports /></ProtectedRoute>} />
        </Routes>
      </div>
    </>
  );
}

export default App;
