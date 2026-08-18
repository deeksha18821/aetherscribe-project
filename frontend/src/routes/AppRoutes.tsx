import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { PageLoader } from '../components/common/PageLoader';
import { Role } from '../types/auth';

// Route-level code splitting with dynamic imports
const LoginPage = lazy(() =>
  import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('../pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const DoctorDashboard = lazy(() =>
  import('../pages/doctor/DoctorDashboard').then((m) => ({ default: m.DoctorDashboard }))
);
const PatientsPage = lazy(() =>
  import('../pages/doctor/PatientsPage').then((m) => ({ default: m.PatientsPage }))
);
const PatientDetailsPage = lazy(() =>
  import('../pages/doctor/PatientDetailsPage').then((m) => ({ default: m.PatientDetailsPage }))
);
const ConsultationsListPage = lazy(() =>
  import('../pages/doctor/ConsultationsListPage').then((m) => ({ default: m.ConsultationsListPage }))
);
const NewConsultationPage = lazy(() =>
  import('../pages/doctor/NewConsultationPage').then((m) => ({ default: m.NewConsultationPage }))
);
const ConsultationDetailsPage = lazy(() =>
  import('../pages/doctor/ConsultationDetailsPage').then((m) => ({ default: m.ConsultationDetailsPage }))
);
const AdminDashboard = lazy(() =>
  import('../pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminUsersPage = lazy(() =>
  import('../pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminAuditLogsPage = lazy(() =>
  import('../pages/admin/AdminAuditLogsPage').then((m) => ({ default: m.AdminAuditLogsPage }))
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Doctor Routes */}
        <Route
          path="/doctor/dashboard"
          element={
            <ProtectedRoute allowedRoles={[Role.DOCTOR, Role.ADMIN]}>
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />

        {/* Patient Management Routes */}
        <Route
          path="/doctor/patients"
          element={
            <ProtectedRoute allowedRoles={[Role.DOCTOR, Role.ADMIN]}>
              <PatientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/patients/:id"
          element={
            <ProtectedRoute allowedRoles={[Role.DOCTOR, Role.ADMIN]}>
              <PatientDetailsPage />
            </ProtectedRoute>
          }
        />

        {/* Consultation Module Routes */}
        <Route
          path="/doctor/consultations"
          element={
            <ProtectedRoute allowedRoles={[Role.DOCTOR, Role.ADMIN]}>
              <ConsultationsListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/consultations/new"
          element={
            <ProtectedRoute allowedRoles={[Role.DOCTOR, Role.ADMIN]}>
              <NewConsultationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/consultations/:id"
          element={
            <ProtectedRoute allowedRoles={[Role.DOCTOR, Role.ADMIN]}>
              <ConsultationDetailsPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={[Role.ADMIN]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={[Role.ADMIN]}>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/audit-logs"
          element={
            <ProtectedRoute allowedRoles={[Role.ADMIN]}>
              <AdminAuditLogsPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback & Default Route */}
        <Route path="/" element={<Navigate to="/doctor/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/doctor/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
};
