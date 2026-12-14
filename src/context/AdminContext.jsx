import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { adminApi } from "../services/api";

const AdminContext = createContext(null);

function extractVerifiedAdmin(payload) {
  const user =
    payload?.data?.user ||
    payload?.data?.admin ||
    payload?.user ||
    payload?.admin ||
    null;

  if (!user || user.role !== "admin") {
    return null;
  }

  return user;
}

function mapStudentFromApi(s) {
  const profile = s.profile || {};
  const educationParts = [
    profile.degree,
     profile.university
    ].filter(Boolean);
  return {
    id: s.id,
    name: s.fullName || "Student",
    email: s.email || "",
    headline: profile.headline || "",
    education: educationParts.join(", ") || "Not provided",
    graduationYear: profile.graduationYear || null,
    availability: profile.availability || "",
    location: profile.location || "Not provided",
    skills: Array.isArray(profile.skills) ? profile.skills : [],
    resumeUrl: profile.resumeUrl || "",
    portfolioUrl: profile.portfolioUrl || "",
    linkedinUrl: profile.linkedinUrl || "",
    githubUrl: profile.githubUrl || "",
    status: s.accountStatus === "blocked" ? "blocked" : profile.status || "pending",
    accountStatus: s.accountStatus || "active",
    approvalStatus: profile.status || "pending",
    rejectionReason: profile.rejectionReason || "",
    history: [],
  };
}

function mapOrganizationFromApi(o) {
  return {
    id: o.id,
    name: o.organizationName || "Organization",
    workEmail: o.contactEmail || o.user?.email || "",
    website: o.website || "",
    orgType: o.orgType || o.industry || "Organization",
    docType: o.verificationDocUrl ? "Verification Document" : "Not uploaded",
    verificationDocUrl: o.verificationDocUrl || "",
    internshipsCount: 0,
    activeInternships: 0,
    status: o.status || "pending",
    rejectionReason: o.rejectionReason || "",
    location: o.location || "",
    about: o.description || "",
  };
}

function mapInternshipFromApi(i) {
  const stipendText = i.stipend?.isPaid
    ? `${i.stipend.currency || "USD"} ${i.stipend.amount ?? 0}`
    : "Unpaid";
  return {
    id: i.id,
    title: i.title || "Internship",
    organizationId: i.organization?.id || "",
    organizationName: i.organization?.organizationName || "Organization",
    category: i.category || "General",
    mode: i.workMode || "remote",
    stipend: stipendText,
    applicantsCount: i.applicantsCount ?? 0,
    status: i.status || "pending_review",
    description: i.description || "",
    responsibilities: Array.isArray(i.responsibilities) ? i.responsibilities : [],
    requirements: Array.isArray(i.requirements) ? i.requirements : [],
    skills: Array.isArray(i.skills) ? i.skills : [],
    location: i.location || "",
    openings: i.openings ?? 1,
    applicationDeadline: i.applicationDeadline
      ? new Date(i.applicationDeadline).toLocaleDateString()
      : "",
    durationMonths: i.durationMonths || 1,
    duration: `${i.durationMonths || 1} month${(i.durationMonths || 1) === 1 ? "" : "s"}`,
    rejectionReason: i.rejectionReason || "",
  };
}

function mapNotificationFromApi(n) {
  const linkByType = {
    organization_status: "/organizations",
    internship_status: "/internships",
    report_update: "/reports",
    application_status: "/applications",
  };
  return {
    id: n.id,
    title: n.title,
    message: n.message,
    read: Boolean(n.isRead),
    time: n.createdAt ? new Date(n.createdAt).toLocaleString() : "",
    link: linkByType[n.type] || "/notifications",
  };
}

function mapReportFromApi(r) {
  return {
    id: r.id,
    category: r.reason || "Report",
    target: `${r.targetType || "item"} (${r.targetId || ""})`,
    reporter: r.reporter?.email || r.reporter?.fullName || "User",
    description: r.description || r.reason || "",
    status: r.status || "open",
    resolutionNotes: r.resolutionNote || "",
    createdAt: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "",
  };
}

function mapAuditLogFromApi(l) {
  return {
    id: l.id,
    adminEmail: l.admin?.email || "Admin",
    action: l.action,
    targetRecord: `${l.targetType}${l.targetId ? ` (${l.targetId})` : ""}`,
    timestamp: l.createdAt ? new Date(l.createdAt).toISOString().slice(0, 16).replace("T", " ") : "",
  };
}

export function AdminProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");
  const [dashboardStats, setDashboardStats] = useState(null);
  const [globalSearch, setGlobalSearch] = useState("");
  const [toasts, setToasts] = useState([]);

  const [students, setStudents] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [internships, setInternships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [reports, setReports] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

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

  const refreshAdminData = useCallback(async () => {
    setDataLoading(true);
    setDataError("");
    try {
      const results = await Promise.allSettled([
        adminApi.getStats(),
        adminApi.getStudents({ limit: 50 }),
        adminApi.getOrganizations({ limit: 50 }),
        adminApi.getInternships({ limit: 50 }),
        adminApi.getApplications({ limit: 50 }),
        adminApi.getNotifications({ limit: 50 }),
        adminApi.getReports({ limit: 50 }),
        adminApi.getSettings(),
        adminApi.getAuditLogs({ limit: 50 }),
      ]);
      const [
        statsRes,
        studentsRes,
        orgsRes,
        internshipsRes,
        appsRes,
        notifsRes,
        reportsRes,
        settingsRes,
        logsRes,
      ] = results;

      const failedCount = results.filter((r) => r.status === "rejected").length;
      if (failedCount === results.length) {
        setDataError("Failed to load admin data from backend. Please check server connectivity.");
      } else if (failedCount > 0) {
        setDataError("Some admin data sections failed to load. Try refreshing.");
      }

      const mappedInternships =
        internshipsRes.status === "fulfilled" &&
        Array.isArray(internshipsRes.value?.data?.internships)
          ? internshipsRes.value.data.internships.map(mapInternshipFromApi)
          : null;

      if (statsRes.status === "fulfilled" && statsRes.value?.data) {
        setDashboardStats(statsRes.value.data);
      }
      if (studentsRes.status === "fulfilled" && Array.isArray(studentsRes.value?.data?.students)) {
        setStudents(studentsRes.value.data.students.map(mapStudentFromApi));
      }
      if (orgsRes.status === "fulfilled" && Array.isArray(orgsRes.value?.data?.organizations)) {
        const mappedOrgs = orgsRes.value.data.organizations.map(mapOrganizationFromApi);
        if (mappedInternships) {
          setOrganizations(
            mappedOrgs.map((org) => {
              const orgInternships = mappedInternships.filter(
                (i) => i.organizationId === org.id || i.organizationName === org.name
              );
              return {
                ...org,
                internshipsCount: orgInternships.length,
                activeInternships: orgInternships.filter((i) => i.status === "published").length,
              };
            })
          );
        } else {
          setOrganizations(mappedOrgs);
        }
      }
      if (mappedInternships) {
        setInternships(mappedInternships);
      }
      if (appsRes.status === "fulfilled" && Array.isArray(appsRes.value?.data?.applications)) {
        setApplications(
          appsRes.value.data.applications.map((a) => ({
            ...a,
            appliedAt: a.appliedAt ? new Date(a.appliedAt).toLocaleDateString() : "",
          }))
        );
      }
      if (notifsRes.status === "fulfilled" && Array.isArray(notifsRes.value?.data?.notifications)) {
        setNotifications(notifsRes.value.data.notifications.map(mapNotificationFromApi));
      }
      if (reportsRes.status === "fulfilled" && Array.isArray(reportsRes.value?.data?.reports)) {
        setReports(reportsRes.value.data.reports.map(mapReportFromApi));
      }
      if (settingsRes.status === "fulfilled" && settingsRes.value?.data?.settings) {
        setSettings((prev) => ({ ...prev, ...settingsRes.value.data.settings }));
      }
      if (logsRes.status === "fulfilled" && Array.isArray(logsRes.value?.data?.auditLogs)) {
        setAuditLogs(logsRes.value.data.auditLogs.map(mapAuditLogFromApi));
      }
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      try {
        const data = await adminApi.me();
        const verifiedAdmin = extractVerifiedAdmin(data);
        if (active) {
          setAdminUser(verifiedAdmin);
          if (verifiedAdmin) {
            refreshAdminData();
          }
        }
      } catch {
        if (active) {
          setAdminUser(null);
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }

    verifySession();

    return () => {
      active = false;
    };
  }, [refreshAdminData]);

  const loginAdmin = async (email, password) => {
    try {
      const data = await adminApi.login(email, password);
      const rawUser =
        data?.data?.user ||
        data?.data?.admin ||
        data?.user ||
        data?.admin ||
        null;
      const verifiedAdmin = extractVerifiedAdmin(data);

      if (!verifiedAdmin) {
        if (rawUser) {
          await adminApi.logout().catch(() => {});
        }
        setAdminUser(null);
        return {
          ok: false,
          message: "Access denied. Only authorized admin accounts are permitted.",
        };
      }

      setAdminUser(verifiedAdmin);
      addToast("Signed in to live backend.");
      refreshAdminData();
      return { ok: true };
    } catch (err) {
      setAdminUser(null);
      const isNetworkDown =
        !err.response ||
        err.code === "ERR_NETWORK" ||
        (err.message && err.message.includes("Network"));
      return {
        ok: false,
        message:
          err.response?.data?.message ||
          (isNetworkDown
            ? "Unable to reach authentication server. Please verify the backend is running."
            : "Invalid admin credentials."),
      };
    }
  };

  const logoutAdmin = async () => {
    await adminApi.logout().catch(() => {});
    setAdminUser(null);
    setDashboardStats(null);
    setStudents([]);
    setOrganizations([]);
    setInternships([]);
    setApplications([]);
    setNotifications([]);
    setReports([]);
    setAuditLogs([]);
    addToast("Signed out safely.", "info");
  };

  const updateStudentStatus = async (id, status, reason = "") => {
    try {
      await adminApi.updateStudentStatus(id, status, reason);
      await refreshAdminData();
      addToast(`Student marked as ${status}.`);
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to update student status.", "error");
    }
  };

  const updateOrganizationStatus = async (id, status, reason = "") => {
    try {
      await adminApi.updateOrganizationStatus(id, status, reason);
      await refreshAdminData();
      addToast(`Organization marked as ${status}.`);
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to update organization status.", "error");
    }
  };

  const updateInternshipStatus = async (id, status, reason = "") => {
    try {
      await adminApi.updateInternshipStatus(id, status, reason);
      await refreshAdminData();
      addToast(`Internship status updated to ${status}.`);
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to update internship status.", "error");
    }
  };

  const updateReport = async (id, status, resolutionNotes = "") => {
    try {
      await adminApi.updateReport(id, status, resolutionNotes);
      await refreshAdminData();
      addToast(`Report updated to ${status}.`);
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to update report.", "error");
    }
  };

  const updatePlatformSettings = async (patch) => {
    try {
      if (Object.hasOwn(patch, "studentRegistrationOpen")) {
        await adminApi.updateSettings({
          studentRegistrationOpen: Boolean(patch.studentRegistrationOpen),
        });
      }
      await refreshAdminData();
      addToast("Platform settings saved.");
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to update platform settings.", "error");
    }
  };

  const markNotificationRead = async (id) => {
    try {
      await adminApi.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to mark notification as read.", "error");
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await adminApi.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      addToast("All notifications marked as read.", "info");
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to mark notifications as read.", "error");
    }
  };

  return (
    <AdminContext.Provider
      value={{
        adminUser,
        authLoading,
        dataLoading,
        dataError,
        dashboardStats,
        refreshAdminData,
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
