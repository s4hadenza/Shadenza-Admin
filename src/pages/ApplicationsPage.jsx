import { useMemo, useState } from "react";
import { Eye, Info, Search } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import StatusBadge from "../components/ui/StatusBadge";
import Modal from "../components/ui/Modal";
import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 6;

export default function ApplicationsPage() {
  const { applications, dashboardStats, dataLoading, dataError, refreshAdminData, globalSearch } = useAdmin();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedApp, setSelectedApp] = useState(null);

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

      {dataError && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <span>{dataError}</span>
          <button type="button" onClick={refreshAdminData} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="admin-card p-4">
          <p className="text-xs text-slate-500">Total Applications</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {dashboardStats?.applications?.total ?? applications.length}
          </p>
        </div>
        <div className="admin-card p-4">
          <p className="text-xs text-slate-500">Shortlisted</p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">
            {dashboardStats?.applications?.shortlisted ??
              applications.filter((a) => a.status === "shortlisted").length}
          </p>
        </div>
        <div className="admin-card p-4">
          <p className="text-xs text-slate-500">Selected</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {dashboardStats?.applications?.selected ??
              applications.filter((a) => a.status === "selected").length}
          </p>
        </div>
        <div className="admin-card p-4">
          <p className="text-xs text-slate-500">Rejected</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">
            {dashboardStats?.applications?.rejected ??
              applications.filter((a) => a.status === "rejected").length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["all", "applied", "shortlisted", "selected", "rejected"].map((st) => (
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
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataLoading && applications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Loading applications...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No applications match the selected filter.
                  </td>
                </tr>
              ) : (
                paginated.map((a) => (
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
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(a)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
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

      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp?.internshipTitle}
        subtitle={selectedApp?.organizationName}
      >
        {selectedApp && (
          <div className="space-y-3 text-xs">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-500">Student</p>
              <p className="mt-0.5 font-semibold text-slate-900">{selectedApp.studentName}</p>
              <p className="text-slate-500">{selectedApp.studentEmail}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Applied Date</p>
                <p className="mt-0.5 font-semibold text-slate-900">{selectedApp.appliedAt || "N/A"}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedApp.status} />
                </div>
              </div>
            </div>
            {selectedApp.coverNote && (
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Cover Note</p>
                <p className="mt-1 leading-relaxed text-slate-800">{selectedApp.coverNote}</p>
              </div>
            )}
            {selectedApp.resumeUrl && (
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Submitted Resume</p>
                <a
                  href={selectedApp.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                >
                  Open Resume Document
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
