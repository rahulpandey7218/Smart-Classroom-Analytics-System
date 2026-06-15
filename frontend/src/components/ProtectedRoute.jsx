import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ProtectedRoute = ({ children, roles }) => {
  const location = useLocation();
  const { user, loading } = useAuth();
  const normalizedUserRole = user?.role?.toString().trim().toLowerCase();
  const normalizedRoles = roles?.map((role) => role?.toString().trim().toLowerCase());

  if (loading) {
    return null;
  }

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !normalizedRoles.includes(normalizedUserRole)) return <Navigate to="/" replace />;
  return children;
};

export default ProtectedRoute;
