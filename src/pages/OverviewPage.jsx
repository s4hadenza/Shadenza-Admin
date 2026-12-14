import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  Flag,
  GraduationCap,
  ArrowRight,
} from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import StatusBadge from "../components/ui/StatusBadge";

export default function OverviewPage() {
  const {
    dashboardStats,
    dataLoading,
    dataError,
    refreshAdminData,
    students,
    organizations,
    internships,
    applications,
    reports,
    auditLogs,
    updateStudentStatus,
    updateOrganizationStatus,
    updateInternshipStatus,
  } = useAdmin();

  const pendingStudents = students.filter((s) => s.status === "pending");
  const approvedStudents = students.filter((s) => s.status === "approved");
  const pendingOrgs = organizations.filter((o) => o.status === "pending");
  const activeInternships = internships.filter((i) => i.status === "published");
  const pendingInternships = internships.filter(
    (i) => i.status === "pending_review" || i.status === "pending"
  );
  const openReports = reports.filter((r) => r.status !== "resolved" && r.status !== "dismissed");

  const categoryData = Object.entries(
    internships.reduce((acc, item) => {
      const cat = item.category || "General";
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {})
  ).map(([category, count]) => ({ category, count }));

  const pipelineChartData = [
    {
      stage: "Students",
      total: dashboardStats?.students?.total ?? students.length,
      approved: dashboardStats?.students?.approved ?? approvedStudents.length,
    },
    {
      stage: "Orgs",
      total: dashboardStats?.organizations?.total ?? organizations.length,
      approved:
        dashboardStats?.organizations?.approved ??
        organizations.filter((o) => o.status === "approved").length,
    },
    {
      stage: "Internships",
      total: dashboardStats?.internships?.total ?? internships.length,
      approved: dashboardStats?.internships?.published ?? activeInternships.length,
    },
    {
      stage: "Applications",
      total: dashboardStats?.applications?.total ?? applications.length,
      approved:
        dashboardStats?.applications?.shortlisted ??
        applications.filter((a) => a.status === "shortlisted").length,
    },
  ];

  const kpis = [
    { label: "Total Students", value: dashboardStats?.students?.total ?? students.length, icon: GraduationCap, accent: "text-indigo-600 bg-indigo-50" },
    { label: "Pending Students", value: dashboardStats?.students?.pending ?? pendingStudents.length, icon: Clock, accent: "text-amber-600 bg-amber-50" },
    { label: "Approved Students", value: dashboardStats?.students?.approved ?? approvedStudents.length, icon: CheckCircle2, accent: "text-emerald-600 bg-emerald-50" },
    { label: "Total Organizations", value: dashboardStats?.organizations?.total ?? organizations.length, icon: Building2, accent: "text-indigo-600 bg-indigo-50" },
    { label: "Pending Organizations", value: dashboardStats?.organizations?.pending ?? pendingOrgs.length, icon: Clock, accent: "text-amber-600 bg-amber-50" },
    { label: "Rejected Organizations", value: dashboardStats?.organizations?.rejected ?? organizations.filter((o) => o.status === "rejected").length, icon: Building2, accent: "text-rose-600 bg-rose-50" },
    { label: "Active Internships", value: dashboardStats?.internships?.published ?? activeInternships.length, icon: Briefcase, accent: "text-emerald-600 bg-emerald-50" },
    { label: "Pending Internships", value: dashboardStats?.internships?.pendingReview ?? pendingInternships.length, icon: Clock, accent: "text-amber-600 bg-amber-50" },
    { label: "Rejected Internships", value: dashboardStats?.internships?.rejected ?? internships.filter((i) => i.status === "rejected").length, icon: Briefcase, accent: "text-rose-600 bg-rose-50" },
    { label: "Applications", value: dashboardStats?.applications?.total ?? applications.length, icon: FileCheck2, accent: "text-sky-600 bg-sky-50" },
    { label: "Open Reports", value: openReports.length, icon: Flag, accent: "text-rose-600 bg-rose-50" },
    {
      label: "New Signups (7d)",
      value:
        (dashboardStats?.recentRegistrations?.last7DaysStudents ?? 0) +
        (dashboardStats?.recentRegistrations?.last7DaysOrganizations ?? 0),
      icon: GraduationCap,
      accent: "text-sky-600 bg-sky-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Overview
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Platform health, verification queues, and moderation activity
          </p>
        </div>
        <button
          type="button"
          onClick={refreshAdminData}
          disabled={dataLoading}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {dataLoading ? "Refreshing..." : "Refresh Data"}
        </button>
      </div>

      {dataError && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <span>{dataError}</span>
          <button
            type="button"
            onClick={refreshAdminData}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="admin-card flex items-center justify-between p-4">
              <div>
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">{item.value}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="admin-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Platform Entity &amp; Approval Overview
              </h2>
              <p className="text-xs text-slate-500">
                Live total vs approved/shortlisted counts from MongoDB
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pipelineChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total"
                  stroke="#4f46e5"
                  fill="#eef2ff"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="approved"
                  name="Approved / Shortlisted"
                  stroke="#0ea5e9"
                  fill="#e0f2fe"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Internships by Category
          </h2>
          <p className="mb-4 text-xs text-slate-500">Active &amp; submitted roles</p>
          <div className="h-64 w-full">
            {categoryData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                No internships available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="category" tick={{ fontSize: 10, fill: "#64748b" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Priority Approval Queue + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="admin-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Priority Approval Queue
              </h2>
              <p className="text-xs text-slate-500">
                Items awaiting immediate administrator review
              </p>
            </div>
            <Link
              to="/students"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
            >
              View queues <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {pendingStudents.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                    Student Verification
                  </span>
                  <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-500">{s.education}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={s.status} />
                  <button
                    type="button"
                    onClick={() => updateStudentStatus(s.id, "approved")}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Approve
                  </button>
                </div>
              </div>
            ))}

            {pendingOrgs.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-600">
                    Organization Approval
                  </span>
                  <p className="text-sm font-semibold text-slate-900">{o.name}</p>
                  <p className="text-xs text-slate-500">{o.workEmail}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={o.status} />
                  <button
                    type="button"
                    onClick={() => updateOrganizationStatus(o.id, "approved")}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Approve
                  </button>
                </div>
              </div>
            ))}

            {pendingInternships.map((i) => (
              <div key={i.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-600">
                    Internship Moderation
                  </span>
                  <p className="text-sm font-semibold text-slate-900">{i.title}</p>
                  <p className="text-xs text-slate-500">{i.organizationName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={i.status} />
                  <button
                    type="button"
                    onClick={() => updateInternshipStatus(i.id, "published")}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Publish
                  </button>
                </div>
              </div>
            ))}

            {pendingStudents.length === 0 &&
              pendingOrgs.length === 0 &&
              pendingInternships.length === 0 && (
                <p className="py-8 text-center text-xs text-slate-500">
                  All priority queues are clear.
                </p>
              )}
          </div>
        </div>

        <div className="admin-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Activity</h2>
            <Link to="/audit-logs" className="text-xs font-semibold text-indigo-600 hover:underline">
              All logs
            </Link>
          </div>
          <div className="space-y-3">
            {auditLogs.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No recent admin activity recorded.
              </p>
            ) : (
              auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="border-b border-slate-100 pb-2.5 last:border-0">
                  <p className="text-xs font-semibold text-slate-900">{log.action}</p>
                  <p className="text-[11px] text-slate-500">{log.targetRecord}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    {log.adminEmail} • {log.timestamp}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
