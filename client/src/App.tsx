import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { UserRole } from './types/domain';

import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminFacilitiesPage } from './pages/admin/AdminFacilitiesPage';
import { AdminCarriersPage } from './pages/admin/AdminCarriersPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';

import { ManagerDashboardPage } from './pages/manager/ManagerDashboardPage';
import { ManagerSlotsPage } from './pages/manager/ManagerSlotsPage';
import { ManagerBookingsPage } from './pages/manager/ManagerBookingsPage';

import { CarrierDashboardPage } from './pages/carrier/CarrierDashboardPage';
import { SlotSearchPage } from './pages/carrier/SlotSearchPage';
import { CarrierBookingsPage } from './pages/carrier/CarrierBookingsPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* Public routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Platform Admin routes */}
            <Route element={<ProtectedRoute allowedRoles={[UserRole.ADMIN]} />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/facilities" element={<AdminFacilitiesPage />} />
              <Route path="/admin/carriers" element={<AdminCarriersPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
            </Route>

            {/* Dock Manager routes */}
            <Route element={<ProtectedRoute allowedRoles={[UserRole.DOCK_MANAGER]} />}>
              <Route path="/manager" element={<ManagerDashboardPage />} />
              <Route path="/manager/slots" element={<ManagerSlotsPage />} />
              <Route path="/manager/bookings" element={<ManagerBookingsPage />} />
            </Route>

            {/* Carrier Representative routes */}
            <Route element={<ProtectedRoute allowedRoles={[UserRole.CARRIER_REP]} />}>
              <Route path="/carrier" element={<CarrierDashboardPage />} />
              <Route path="/carrier/search" element={<SlotSearchPage />} />
              <Route path="/carrier/bookings" element={<CarrierBookingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
