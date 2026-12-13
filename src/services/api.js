const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const adminApi = {
  // Auth
  login: (email, password) =>
    request("/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request("/admin/auth/me"),
  logout: () => request("/admin/auth/logout", { method: "POST" }),

  // Overview
  getStats: () => request("/admin/stats"),

  // Organizations
  getOrganizations: (status = "") =>
    request(`/admin/organizations${status ? `?status=${status}` : ""}`),
  updateOrganizationStatus: (id, status) =>
    request(`/admin/organizations/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Internships
  getInternships: (status = "") =>
    request(`/admin/internships${status ? `?status=${status}` : ""}`),
  updateInternshipStatus: (id, status) =>
    request(`/admin/internships/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Students
  getStudents: (search = "") =>
    request(`/admin/students${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  toggleBlockStudent: (id, isBlocked) =>
    request(`/admin/students/${id}/block`, {
      method: "PATCH",
      body: JSON.stringify({ isBlocked }),
    }),

  // Reports
  getReports: (status = "") =>
    request(`/admin/reports${status ? `?status=${status}` : ""}`),
  resolveReport: (id, status = "resolved") =>
    request(`/admin/reports/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Settings & Audit Logs
  getSettings: () => request("/admin/settings"),
  updateSettings: (studentRegistrationOpen) =>
    request("/admin/settings", {
      method: "PATCH",
      body: JSON.stringify({ studentRegistrationOpen }),
    }),
  getAuditLogs: () => request("/admin/audit-logs"),
};
