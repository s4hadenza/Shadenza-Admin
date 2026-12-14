import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 8;

export default function AuditLogsPage() {
  const { auditLogs, dataLoading, dataError, refreshAdminData, globalSearch } = useAdmin();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const q = (search || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return auditLogs.filter((log) => {
      if (!q) return true;
      return (
        log.adminEmail.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.targetRecord.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Audit Logs
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Immutable trail of every administrative action across SHADENZA
          </p>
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
            placeholder="Search audit logs..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {dataError && (
          <div className="flex items-center justify-between border-b border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <span>{dataError}</span>
            <button type="button" onClick={refreshAdminData} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Administrator</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target Record</th>
                <th className="px-4 py-3">Date &amp; Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataLoading && auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                    Loading audit logs...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                    No audit logs match the search query.
                  </td>
                </tr>
              ) : (
                paginated.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {log.adminEmail}
                  </td>
                  <td className="px-4 py-3.5 text-indigo-700 font-semibold">
                    {log.action}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{log.targetRecord}</td>
                  <td className="px-4 py-3.5 text-slate-500">{log.timestamp}</td>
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
    </div>
  );
}
