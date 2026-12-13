import { useEffect, useState } from "react";
import {
  Activity,
  Briefcase,
  Building2,
  ExternalLink,
  Flag,
  GraduationCap,
  LogOut,
  Search,
  Settings,
  Shield,
} from "lucide-react";
import { adminApi } from "../services/api";

const demoOrgs = [
  {
    _id: "o1",
    name: "CloudPulse AI",
    workEmail: "hr@cloudpulse.io",
    website: "https://cloudpulse.io",
    verificationDocUrl: "https://example.com/gst-certificate.pdf",
    status: "pending",
  },
  {
    _id: "o2",
    name: "NovaTech Labs",
    workEmail: "team@novatech.com",
    website: "https://novatech.com",
    verificationDocUrl: "",
    status: "approved",
  },
];

const demoInternships = [
  { _id: "i1", title: "Backend Node.js Intern", orgName: "NovaTech Labs", status: "pending" },
  { _id: "i2", title: "Frontend React Intern", orgName: "NovaTech Labs", status: "published" },
];

const demoStudents = [
  { _id: "s1", name: "Aarav Sharma", email: "aarav@college.edu", isBlocked: false },
  { _id: "s2", name: "Rohan Mehta", email: "rohan@college.edu", isBlocked: false },
];

const demoReports = [
  { _id: "r1", target: "Growth Intern @ UnknownOrg", reason: "Unclear stipend details", status: "open" },
];

const demoLogs = [
  { _id: "l1", adminName: "SHADENZA Admin", action: "Approved organization NovaTech Labs", createdAt: "Today, 10:30 AM" },
];

export default function AdminDashboard({ admin, isDemo, onLogout }) {
  const [tab, setTab] = useState("overview");
  const [orgs, setOrgs] = useState(demoOrgs);
  const [internships, setInternships] = useState(demoInternships);
  const [students, setStudents] = useState(demoStudents);
  const [reports, setReports] = useState(demoReports);
  const [studentRegOpen, setStudentRegOpen] = useState(true);
  const [studentSearch, setStudentSearch] = useState("");
  const [auditLogs, setAuditLogs] = useState(demoLogs);

  useEffect(() => {
    if (isDemo) return;
    // Load live data from Express Backend when connected
    Promise.allSettled([
      adminApi.getOrganizations(),
      adminApi.getInternships(),
      adminApi.getStudents(),
      adminApi.getReports(),
      adminApi.getSettings(),
      adminApi.getAuditLogs(),
    ]).then(([o, i, s, r, st, l]) => {
      if (o.status === "fulfilled" && o.value.data) setOrgs(o.value.data);
      if (i.status === "fulfilled" && i.value.data) setInternships(i.value.data);
      if (s.status === "fulfilled" && s.value.data) setStudents(s.value.data);
      if (r.status === "fulfilled" && r.value.data) setReports(r.value.data);
      if (st.status === "fulfilled" && st.value.data) {
        setStudentRegOpen(Boolean(st.value.data.studentRegistrationOpen));
      }
      if (l.status === "fulfilled" && l.value.data) setAuditLogs(l.value.data);
    });
  }, [isDemo]);

  const appendLog = (action) => {
    setAuditLogs((prev) => [
      {
        _id: String(Date.now()),
        adminName: admin?.name || "Admin",
        action,
        createdAt: "Just now",
      },
      ...prev,
    ]);
  };

  const handleOrgStatus = async (id, status, name) => {
    if (!isDemo) await adminApi.updateOrganizationStatus(id, status).catch(() => {});
    setOrgs((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
    appendLog(`${status} organization ${name}`);
  };

  const handleInternshipStatus = async (id, status, title) => {
    if (!isDemo) await adminApi.updateInternshipStatus(id, status).catch(() => {});
    setInternships((prev) =>
      prev.map((i) => (i._id === id ? { ...i, status } : i))
    );
    appendLog(`${status} internship "${title}"`);
  };

  const handleBlockStudent = async (id, name, current) => {
    if (!isDemo) await adminApi.toggleBlockStudent(id, !current).catch(() => {});
    setStudents((prev) =>
      prev.map((s) => (s._id === id ? { ...s, isBlocked: !current } : s))
    );
    appendLog(`${current ? "Unblocked" : "Blocked"} student ${name}`);
  };

  const handleResolveReport = async (id, target) => {
    if (!isDemo) await adminApi.resolveReport(id, "resolved").catch(() => {});
    setReports((prev) =>
      prev.map((r) => (r._id === id ? { ...r, status: "resolved" } : r))
    );
    appendLog(`Resolved report for ${target}`);
  };

  const handleToggleReg = async () => {
    const next = !studentRegOpen;
    if (!isDemo) await adminApi.updateSettings(next).catch(() => {});
    setStudentRegOpen(next);
    appendLog(`Turned Student Registration ${next ? "ON" : "OFF"}`);
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.email.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const navTabs = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "orgs", label: "Organizations", icon: Building2 },
    { id: "internships", label: "Internships", icon: Briefcase },
    { id: "students", label: "Students", icon: GraduationCap },
    { id: "reports", label: "Reports", icon: Flag },
    { id: "settings", label: "Settings & Audit Log", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#050811] text-white">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-[#070b16]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 text-xs font-extrabold text-white">
              S
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-wider text-white">
                  SHADENZA ADMIN
                </span>
                <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-sky-300">
                  {isDemo ? "Demo Mode" : "Live API"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Signed in as {admin?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {navTabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? "btn-gradient-brand text-white"
                    : "border border-white/10 bg-[#0b1120] text-slate-300 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="mt-8">
          {tab === "overview" && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-[#0b1120]/80 p-6">
                <p className="text-xs text-slate-400">Total Students</p>
                <p className="mt-2 text-3xl font-extrabold text-white">
                  {students.length}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0b1120]/80 p-6">
                <p className="text-xs text-slate-400">Pending Organizations</p>
                <p className="mt-2 text-3xl font-extrabold text-amber-400">
                  {orgs.filter((o) => o.status === "pending").length}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0b1120]/80 p-6">
                <p className="text-xs text-slate-400">Published Internships</p>
                <p className="mt-2 text-3xl font-extrabold text-sky-400">
                  {internships.filter((i) => i.status === "published").length}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0b1120]/80 p-6">
                <p className="text-xs text-slate-400">Open Reports</p>
                <p className="mt-2 text-3xl font-extrabold text-rose-400">
                  {reports.filter((r) => r.status === "open").length}
                </p>
              </div>
            </div>
          )}

          {tab === "orgs" && (
            <div className="space-y-4">
              {orgs.map((org) => (
                <div
                  key={org._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0b1120]/80 p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <h2 className="text-lg font-bold text-white">{org.name}</h2>
                    <p className="text-xs text-slate-400">
                      {org.workEmail} • {org.website}
                    </p>
                    {org.verificationDocUrl && (
                      <a
                        href={org.verificationDocUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs text-sky-400 hover:underline"
                      >
                        View Verification Document <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase text-sky-300">
                      {org.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOrgStatus(org._id, "approved", org.name)}
                      className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOrgStatus(org._id, "rejected", org.name)}
                      className="rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "internships" && (
            <div className="space-y-4">
              {internships.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0b1120]/80 p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <h2 className="text-lg font-bold text-white">{item.title}</h2>
                    <p className="text-xs text-slate-400">{item.orgName}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase text-sky-300">
                      {item.status}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleInternshipStatus(item._id, "published", item.title)
                      }
                      className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300"
                    >
                      Approve &amp; Publish
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleInternshipStatus(item._id, "unpublished", item.title)
                      }
                      className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300"
                    >
                      Unpublish
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleInternshipStatus(item._id, "closed", item.title)
                      }
                      className="rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-300"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "students" && (
            <div className="space-y-4">
              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search students by name or email..."
                  className="w-full rounded-xl border border-white/10 bg-[#0b1120] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>

              {filteredStudents.map((s) => (
                <div
                  key={s._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0b1120]/80 p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <h2 className="text-lg font-bold text-white">{s.name}</h2>
                    <p className="text-xs text-slate-400">{s.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleBlockStudent(s._id, s.name, s.isBlocked)
                    }
                    className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                      s.isBlocked
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {s.isBlocked ? "Unblock Student" : "Block Student"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "reports" && (
            <div className="space-y-4">
              {reports.map((r) => (
                <div
                  key={r._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0b1120]/80 p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <h2 className="text-base font-bold text-white">{r.target}</h2>
                    <p className="text-xs text-slate-400">Reason: {r.reason}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase text-amber-300">
                      {r.status}
                    </span>
                    {r.status === "open" && (
                      <button
                        type="button"
                        onClick={() => handleResolveReport(r._id, r.target)}
                        className="rounded-lg bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-300"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "settings" && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#0b1120]/80 p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Shield className="h-4 w-4 text-sky-400" /> Platform Settings
                </h2>
                <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-[#050811] p-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Student Registration
                    </p>
                    <p className="text-xs text-slate-400">
                      Allow new students to sign up on SHADENZA
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleReg}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                      studentRegOpen
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {studentRegOpen ? "ON" : "OFF"}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0b1120]/80 p-6">
                <h2 className="text-lg font-bold text-white">Audit Log</h2>
                <div className="mt-4 space-y-3">
                  {auditLogs.map((log) => (
                    <div
                      key={log._id}
                      className="flex items-center justify-between gap-4 border-b border-white/10 pb-2 text-xs"
                    >
                      <span className="text-slate-200">{log.action}</span>
                      <span className="shrink-0 text-slate-500">
                        {log.createdAt}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
