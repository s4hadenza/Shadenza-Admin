import { useMemo, useState } from "react";
import { Info, Search } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import StatusBadge from "../components/ui/StatusBadge";
import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 6;

export default function ApplicationsPage() {
  const { applications, globalSearch } = useAdmin();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const q = (search || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      const matchStatus = statusFilter === "all" || a.status === statusFilter;
      const matchSearch =
        !q ||
        a.studentName.toLowerCase().includes(q) ||
        a.internshipTitle.toLowerCase().includes(q) ||
        a.organizationName.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [applications, statusFilter, q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Applications Overview
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Platform-wide application visibility and status monitoring
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs text-indigo-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <p>
          <strong>Governance Rule:</strong> Organizations manage and shortlist their
          own applicants directly. Administrators only intervene when a formal dispute
          or unfair rejection report is filed.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="admin-card p-4">
          <p className="text-xs text-slate-500">Total Applications</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{applications.length}</p>
        </div>
        <div className="admin-card p-4">
          <p className="text-xs text-slate-500">Shortlisted</p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">
            {applications.filter((a) => a.status === "shortlisted").length}
          </p>
        </div>
        <div className="admin-card p-4">
          <p className="text-xs text-slate-500">Rejected</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">
            {applications.filter((a) => a.status === "rejected").length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["all", "applied", "shortlisted", "rejected"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                statusFilter === st
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search applications..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Internship</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Applied Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{a.studentName}</p>
                    <p className="text-slate-500">{a.studentEmail}</p>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-800">
                    {a.internshipTitle}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{a.organizationName}</td>
                  <td className="px-4 py-3.5 text-slate-500">{a.appliedAt}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
