import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/domain';

export const HomeRedirectPage: React.FC = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role === UserRole.ADMIN) return <Navigate to="/admin" replace />;
  if (user.role === UserRole.DOCK_MANAGER) return <Navigate to="/manager" replace />;
  return <Navigate to="/carrier" replace />;
};
