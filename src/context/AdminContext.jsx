import { createContext, useCallback, useContext, useState } from "react";
import { adminApi } from "../services/api";
import {
  initialApplications,
  initialAuditLogs,
  initialInternships,
  initialNotifications,
  initialOrganizations,
  initialReports,
  initialStudents,
} from "../data/mockAdminData";

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [globalSearch, setGlobalSearch] = useState("");
  const [toasts, setToasts] = useState([]);

  const [students, setStudents] = useState(initialStudents);
  const [organizations, setOrganizations] = useState(initialOrganizations);
  const [internships, setInternships] = useState(initialInternships);
  const [applications] = useState(initialApplications);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [reports, setReports] = useState(initialReports);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);

  const [settings, setSettings] = useState({
    studentRegistrationOpen: true,
    organizationRegistrationOpen: true,
    autoRequireInternshipReview: true,
    jobsModuleEnabled: false,
    freelanceModuleEnabled: false,
  });

  const addToast = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const recordAudit = useCallback(
    (action, targetRecord) => {
      const now = new Date();
      const timestamp = now.toISOString().slice(0, 16).replace("T", " ");
      setAuditLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          adminEmail: adminUser?.email || "admin@shadenza.com",
          action,
          targetRecord,
          timestamp,
        },
        ...prev,
      ]);
    },
    [adminUser]
  );

  const loginAdmin = async (email, password) => {
    try {
      const data = await adminApi.login(email, password);
      setAdminUser(data.user || { name: "SHADENZA Admin", email, role: "admin" });
      setIsDemoMode(false);
      addToast("Signed in to live backend.");
      return { ok: true };
    } catch (err) {
      const isNetworkDown =
        !err.response ||
        err.code === "ERR_NETWORK" ||
        (err.message && err.message.includes("Network"));
      if (isNetworkDown) {
        setAdminUser({
          name: "SHADENZA Admin",
          email: email || "admin1@shadenza.com",
          role: "admin",
        });
        setIsDemoMode(true);
        addToast("Backend offline — entered Preview Mode.", "info");
        return { ok: true };
      }
      return {
        ok: false,
        message: err.response?.data?.message || "Invalid admin credentials.",
      };
    }
  };

  const logoutAdmin = async () => {
    if (!isDemoMode) {
      await adminApi.logout().catch(() => {});
    }
    setAdminUser(null);
    addToast("Signed out safely.", "info");
  };

  const updateStudentStatus = async (id, status, reason = "") => {
    if (!isDemoMode) {
      await adminApi.updateStudentStatus(id, status, reason).catch(() => {});
    }
    const target = students.find((s) => s.id === id);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status,
              rejectionReason: reason || s.rejectionReason,
              history: [
                `${status.toUpperCase()}${reason ? `: ${reason}` : ""} (Just now)`,
                ...s.history,
              ],
            }
          : s
      )
    );
    recordAudit(`Student ${status}`, `${target?.name || id} (${id})`);
    addToast(`Student marked as ${status}.`);
  };

  const updateOrganizationStatus = async (id, status, reason = "") => {
    if (!isDemoMode) {
      await adminApi.updateOrganizationStatus(id, status, reason).catch(() => {});
    }
    const target = organizations.find((o) => o.id === id);
    setOrganizations((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
    recordAudit(`Organization ${status}`, `${target?.name || id} (${id})`);
    addToast(`Organization marked as ${status}.`);
  };

  const updateInternshipStatus = async (id, status, reason = "") => {
    if (!isDemoMode) {
      await adminApi.updateInternshipStatus(id, status, reason).catch(() => {});
    }
    const target = internships.find((i) => i.id === id);
    setInternships((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status } : i))
    );
    recordAudit(`Internship ${status}`, `${target?.title || id} (${id})`);
    addToast(`Internship status updated to ${status}.`);
  };

  const updateReport = async (id, status, resolutionNotes = "") => {
    if (!isDemoMode) {
      await adminApi.updateReport(id, status, resolutionNotes).catch(() => {});
    }
    const target = reports.find((r) => r.id === id);
    setReports((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status, resolutionNotes } : r
      )
    );
    recordAudit(`Report ${status}`, `${target?.category || id} (${id})`);
    addToast(`Report updated to ${status}.`);
  };

  const updatePlatformSettings = async (patch) => {
    if (!isDemoMode) {
      await adminApi.updateSettings(patch).catch(() => {});
    }
    setSettings((prev) => ({ ...prev, ...patch }));
    const keys = Object.keys(patch).join(", ");
    recordAudit("Updated Platform Settings", keys);
    addToast("Platform settings saved.");
  };

  const markNotificationRead = async (id) => {
    if (!isDemoMode) {
      await adminApi.markNotificationRead(id).catch(() => {});
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = async () => {
    if (!isDemoMode) {
      await adminApi.markAllNotificationsRead().catch(() => {});
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast("All notifications marked as read.", "info");
  };

  return (
    <AdminContext.Provider
      value={{
        adminUser,
        isDemoMode,
        globalSearch,
        setGlobalSearch,
        toasts,
        addToast,
        dismissToast,
        students,
        organizations,
        internships,
        applications,
        notifications,
        reports,
        auditLogs,
        settings,
        loginAdmin,
        logoutAdmin,
        updateStudentStatus,
        updateOrganizationStatus,
        updateInternshipStatus,
        updateReport,
        updatePlatformSettings,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used within AdminProvider");
  }
  return ctx;
}
