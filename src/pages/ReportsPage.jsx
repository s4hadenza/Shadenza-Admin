import { useMemo, useState } from "react";
import { ExternalLink, Eye } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import StatusBadge from "../components/ui/StatusBadge";
import Modal from "../components/ui/Modal";

export default function ReportsPage() {
  const { reports, dataLoading, dataError, refreshAdminData, globalSearch, updateReport } = useAdmin();
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");
  const [nextStatus, setNextStatus] = useState("resolved");

  const q = globalSearch.trim().toLowerCase();

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      const matchStatus = statusFilter === "all" || r.status === statusFilter;
      const matchSearch =
        !q ||
        r.category.toLowerCase().includes(q) ||
        r.target.toLowerCase().includes(q) ||
        r.reporter.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [reports, statusFilter, q]);

  const openModal = (report) => {
    setSelected(report);
    setNotes(report.resolutionNotes || "");
    setNextStatus(report.status === "open" ? "reviewed" : "resolved");
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateReport(selected.id, nextStatus, notes);
    setSelected(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Reports &amp; Dispute Center
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Handle fraud complaints, suspicious accounts, unfair rejections, and payment disputes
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

      <div className="flex flex-wrap gap-1.5">
        {["all", "open", "reviewed", "resolved", "dismissed"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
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

      <div className="space-y-3">
        {dataLoading && reports.length === 0 ? (
          <div className="admin-card p-10 text-center text-xs text-slate-500">
            Loading reports...
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-card p-10 text-center text-xs text-slate-500">
            No reports match the selected filter.
          </div>
        ) : (
          filtered.map((r) => (
          <div
            key={r.id}
            className="admin-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                  {r.category}
                </span>
                <StatusBadge status={r.status} />
                <span className="text-[11px] text-slate-400">{r.createdAt}</span>
              </div>
              <h2 className="text-sm font-bold text-slate-900">{r.target}</h2>
              <p className="text-xs text-slate-600">{r.description}</p>
              <p className="text-[11px] text-slate-400">Reported by: {r.reporter}</p>
            </div>

            <button
              type="button"
              onClick={() => openModal(r)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Eye className="h-3.5 w-3.5" /> Review &amp; Resolve
            </button>
          </div>
          ))
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.category}
        subtitle={selected ? `Target: ${selected.target}` : ""}
        size="lg"
      >
        {selected && (
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="font-semibold text-slate-500">Complaint Details</p>
              <p className="mt-1 text-slate-800">{selected.description}</p>
            </div>

            {selected.evidenceUrl && (
              <div>
                <p className="font-semibold text-slate-700">Submitted Evidence</p>
                <a
                  href={selected.evidenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                >
                  Open Evidence Attachment <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700">Update Status</label>
              <select
                value={nextStatus}
                disabled={selected.status === "resolved" || selected.status === "dismissed"}
                onChange={(e) => setNextStatus(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
              >
                <option value="reviewed">Reviewed</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Dismissed</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700">
                Resolution Notes
              </label>
              <textarea
                required
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Document actions taken and dispute outcome..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
              >
                Save Resolution
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
