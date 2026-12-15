import axios from "axios";

const RAW_API_BASE = (
  import.meta.env.VITE_API_URL || "https://shadenza-backend.onrender.com/api/v1"
)
  .trim()
  .replace(/\/+$/, "");

const API_BASE = RAW_API_BASE.endsWith("/api/v1")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api/v1`;

const ADMIN_TOKEN_KEY = "shadenza_admin_access_token";

export function getAdminAccessToken() {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAdminAccessToken(token) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000,
});

apiClient.interceptors.request.use((config) => {
  const token = getAdminAccessToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || "";

    const isAuthRoute =
      url.includes("/auth/login") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/logout") ||
      url.includes("/auth/forgot-password") ||
      url.includes("/auth/verify-reset-otp") ||
      url.includes("/auth/reset-password");

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRoute &&
      getAdminAccessToken()
    ) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = apiClient
            .post("/auth/refresh")
            .then((res) => {
              const nextToken = res?.data?.data?.accessToken;
              if (nextToken) setAdminAccessToken(nextToken);
              return res;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        await refreshPromise;
        return apiClient(originalRequest);
      } catch (refreshError) {
        setAdminAccessToken("");
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const adminApi = {
  // Auth
  login: async (email, password) => {
    const res = await apiClient.post("/auth/login", { email, password });
    const token = res?.data?.data?.accessToken;
    if (token) setAdminAccessToken(token);
    return res.data;
  },
  forgotPassword: (email) =>
    apiClient.post("/auth/forgot-password", { email }).then((r) => r.data),
  verifyResetOtp: (email, otp) =>
    apiClient.post("/auth/verify-reset-otp", { email, otp }).then((r) => r.data),
  resetPassword: ({ token, newPassword }) =>
    apiClient.post("/auth/reset-password", { token, newPassword }).then((r) => r.data),
  me: () => apiClient.get("/admin/auth/me").then((r) => r.data),
  logout: async () => {
    try {
      const res = await apiClient.post("/auth/logout");
      return res.data;
    } finally {
      setAdminAccessToken("");
    }
  },
  changePassword: (currentPassword, newPassword) =>
    apiClient
      .post("/auth/change-password", { currentPassword, newPassword })
      .then((r) => r.data),

  // Overview
  getStats: () => apiClient.get("/admin/stats").then((r) => r.data),

  // Students Verification
  getStudents: (params = {}) =>
    apiClient.get("/admin/students", { params }).then((r) => r.data),
  updateStudentStatus: (id, status, reason = "") =>
    apiClient
      .patch(`/admin/students/${id}/status`, {
        status,
        ...(reason ? { reason } : {}),
      })
      .then((r) => r.data),

  // Organizations
  getOrganizations: (params = {}) =>
    apiClient.get("/admin/organizations", { params }).then((r) => r.data),
  updateOrganizationStatus: (id, status, reason = "") =>
    apiClient
      .patch(`/admin/organizations/${id}/status`, {
        status,
        ...(reason ? { rejectionReason: reason } : {}),
      })
      .then((r) => r.data),

  // Internships Moderation
  getInternships: (params = {}) =>
    apiClient.get("/admin/internships", { params }).then((r) => r.data),
  updateInternshipStatus: (id, status, reason = "") =>
    apiClient
      .patch(`/admin/internships/${id}/status`, {
        status,
        ...(reason ? { rejectionReason: reason } : {}),
      })
      .then((r) => r.data),

  // Applications Overview
  getApplications: (params = {}) =>
    apiClient.get("/admin/applications", { params }).then((r) => r.data),

  // Notifications
  getNotifications: (params = {}) =>
    apiClient.get("/admin/notifications", { params }).then((r) => r.data),
  markNotificationRead: (id) =>
    apiClient.patch(`/admin/notifications/${id}/read`).then((r) => r.data),
  markAllNotificationsRead: () =>
    apiClient.patch("/admin/notifications/read-all").then((r) => r.data),

  // Reports & Disputes
  getReports: (params = {}) =>
    apiClient.get("/admin/reports", { params }).then((r) => r.data),
  updateReport: (id, status, resolutionNotes = "") =>
    apiClient
      .patch(`/admin/reports/${id}/status`, { status, resolutionNotes })
      .then((r) => r.data),

  // Platform Settings & Audit Logs
  getSettings: () => apiClient.get("/admin/settings").then((r) => r.data),
  updateSettings: (payload) =>
    apiClient.patch("/admin/settings", payload).then((r) => r.data),
  getAuditLogs: (params = {}) =>
    apiClient.get("/admin/audit-logs", { params }).then((r) => r.data),
};
