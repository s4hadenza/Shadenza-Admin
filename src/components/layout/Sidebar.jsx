import { NavLink } from "react-router-dom";
import {
  Activity,
  Bell,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileCheck2,
  Flag,
  GraduationCap,
  Settings,
  UserCheck,
  X,
} from "lucide-react";
import { useAdmin } from "../../context/AdminContext";

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { students, organizations, internships, reports, notifications } = useAdmin();

  const pendingStudents = students.filter((s) => s.status === "pending").length;
  const pendingOrgs = organizations.filter((o) => o.status === "pending").length;
  const pendingInternships = internships.filter((i) => i.status === "pending").length;
  const openReports = reports.filter((r) => r.status !== "resolved").length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const navGroups = [
    {
      title: "Core",
      items: [
        { to: "/", label: "Overview", icon: Activity },
        { to: "/students", label: "Student Verification", icon: GraduationCap, badge: pendingStudents },
        { to: "/organizations", label: "Organizations", icon: Building2, badge: pendingOrgs },
        { to: "/internships", label: "Internship Moderation", icon: Briefcase, badge: pendingInternships },
        { to: "/applications", label: "Applications", icon: FileCheck2 },
      ],
    },
    {
      title: "Trust & Operations",
      items: [
        { to: "/reports", label: "Reports & Disputes", icon: Flag, badge: openReports },
        { to: "/notifications", label: "Notifications", icon: Bell, badge: unreadNotifs },
        { to: "/audit-logs", label: "Audit Logs", icon: ClipboardList },
      ],
    },
    {
      title: "System",
      items: [
        { to: "/settings", label: "Platform Settings", icon: Settings },
        { to: "/account", label: "Admin Account", icon: UserCheck },
      ],
    },
  ];

  const content = (
    <div className="flex h-full flex-col bg-[#0B1220] text-slate-300">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <img
            src="/shadenza-logo.jpg"
            alt="SHADENZA logo"
            className="h-8 w-8 shrink-0 rounded-lg border border-white/15 object-cover"
          />
          {!collapsed && (
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-wider text-white">SHADENZA</p>
              <p className="text-[10px] font-medium uppercase tracking-widest text-indigo-300">
                Control Center
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Toggle sidebar"
          className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:inline-flex"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {navGroups.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {group.title}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-300 hover:bg-white/8 hover:text-white"
                      }`
                    }
                  >
                    <span className="flex items-center gap-3 overflow-hidden">
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && item.badge > 0 && (
                      <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer note */}
      {!collapsed && (
        <div className="border-t border-white/10 p-4 text-[11px] text-slate-400">
          <p className="font-medium text-slate-300">Internships Active</p>
          <p className="mt-0.5 text-slate-500">Jobs &amp; Freelance: Coming Soon</p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{content}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64">{content}</div>
        </div>
      )}
    </>
  );
}
