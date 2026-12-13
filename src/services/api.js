import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

export const adminApi = {
  // Auth
  login: (email, password) =>
    apiClient.post("/admin/auth/login", { email, password }).then((r) => r.data),
  forgotPassword: (email) =>
    apiClient.post("/admin/auth/forgot-password", { email }).then((r) => r.data),
  me: () => apiClient.get("/admin/auth/me").then((r) => r.data),
  logout: () => apiClient.post("/admin/auth/logout").then((r) => r.data),

  // Overview
  getStats: () => apiClient.get("/admin/stats").then((r) => r.data),

  // Students Verification
  getStudents: (params = {}) =>
    apiClient.get("/admin/students", { params }).then((r) => r.data),
  updateStudentStatus: (id, status, reason = "") =>
    apiClient
      .patch(`/admin/students/${id}`, { status, reason })
      .then((r) => r.data),

  // Organizations
  getOrganizations: (params = {}) =>
    apiClient.get("/admin/organizations", { params }).then((r) => r.data),
  updateOrganizationStatus: (id, status, reason = "") =>
    apiClient
      .patch(`/admin/organizations/${id}`, { status, reason })
      .then((r) => r.data),

  // Internships Moderation
  getInternships: (params = {}) =>
    apiClient.get("/admin/internships", { params }).then((r) => r.data),
  updateInternshipStatus: (id, status, reason = "") =>
    apiClient
      .patch(`/admin/internships/${id}`, { status, reason })
      .then((r) => r.data),

  // Applications Overview
  getApplications: (params = {}) =>
    apiClient.get("/admin/applications", { params }).then((r) => r.data),

  // Notifications
  getNotifications: () =>
    apiClient.get("/admin/notifications").then((r) => r.data),
  markNotificationRead: (id) =>
    apiClient.patch(`/admin/notifications/${id}/read`).then((r) => r.data),
  markAllNotificationsRead: () =>
    apiClient.patch("/admin/notifications/read-all").then((r) => r.data),

  // Reports & Disputes
  getReports: (params = {}) =>
    apiClient.get("/admin/reports", { params }).then((r) => r.data),
  updateReport: (id, status, resolutionNotes = "") =>
    apiClient
      .patch(`/admin/reports/${id}`, { status, resolutionNotes })
      .then((r) => r.data),

  // Platform Settings & Audit Logs
  getSettings: () => apiClient.get("/admin/settings").then((r) => r.data),
  updateSettings: (payload) =>
    apiClient.patch("/admin/settings", payload).then((r) => r.data),
  getAuditLogs: (params = {}) =>
    apiClient.get("/admin/audit-logs", { params }).then((r) => r.data),
};
