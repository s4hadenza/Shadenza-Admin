import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AdminProvider, useAdmin } from "./context/AdminContext";
import AdminLayout from "./components/layout/AdminLayout";
import ToastContainer from "./components/ui/ToastContainer";
import LoginPage from "./pages/LoginPage";
import OverviewPage from "./pages/OverviewPage";
import StudentsPage from "./pages/StudentsPage";
import OrganizationsPage from "./pages/OrganizationsPage";
import InternshipsPage from "./pages/InternshipsPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import NotificationsPage from "./pages/NotificationsPage";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";
import AuditLogsPage from "./pages/AuditLogsPage";
import AccountPage from "./pages/AccountPage";

function ProtectedRoutes() {
  const { adminUser } = useAdmin();

  if (!adminUser) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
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
