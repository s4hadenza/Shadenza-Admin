import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AdminProvider, useAdmin } from "./context/AdminContext";
import AdminLayout from "./components/layout/AdminLayout";
import ToastContainer from "./components/ui/ToastContainer";
import LoginPage from "./pages/LoginPage";

const OverviewPage = lazy(() => import("./pages/OverviewPage"));
const StudentsPage = lazy(() => import("./pages/StudentsPage"));
const OrganizationsPage = lazy(() => import("./pages/OrganizationsPage"));
const InternshipsPage = lazy(() => import("./pages/InternshipsPage"));
const ApplicationsPage = lazy(() => import("./pages/ApplicationsPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const AuditLogsPage = lazy(() => import("./pages/AuditLogsPage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));

function PageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-xs font-medium text-slate-500">
      Loading page...
    </div>
  );
}

function ProtectedRoutes() {
  const { adminUser, authLoading } = useAdmin();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-xs font-medium text-slate-500">
        Verifying administrator session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/organizations" element={<OrganizationsPage />} />
          <Route path="/internships" element={<InternshipsPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/audit-logs" element={<AuditLogsPage />} />
          <Route path="/account" element={<AccountPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AdminProvider>
        <ProtectedRoutes />
        <ToastContainer />
      </AdminProvider>
    </BrowserRouter>
  );
}
