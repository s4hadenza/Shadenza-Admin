import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

const LABELS = {
  students: "Student Verification Center",
  organizations: "Organization Management",
  internships: "Internship Moderation",
  applications: "Applications Overview",
  notifications: "Notification Center",
  reports: "Reports & Dispute Center",
  settings: "Platform Settings",
  "audit-logs": "Audit Logs",
  account: "Admin Account",
};

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split("/").filter(Boolean);

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
      <Link to="/" className="inline-flex items-center gap-1 hover:text-slate-900">
        <Home className="h-3.5 w-3.5" />
        <span>Dashboard</span>
      </Link>
      {segments.map((seg) => (
        <span key={seg} className="inline-flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-medium text-slate-900">
            {LABELS[seg] || seg}
          </span>
        </span>
      ))}
    </nav>
  );
}
