import { useMemo, useState } from "react";
import { ExternalLink, Eye, Search } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import StatusBadge from "../components/ui/StatusBadge";
import Modal from "../components/ui/Modal";
import Pagination from "../components/ui/Pagination";

const TABS = ["all", "pending", "approved", "rejected", "blocked"];
const PAGE_SIZE = 5;

export default function StudentsPage() {
  const { students, dataLoading, dataError, refreshAdminData, globalSearch, updateStudentStatus } = useAdmin();
  const [tab, setTab] = useState("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [previewStudent, setPreviewStudent] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [reason, setReason] = useState("");

  const combinedSearch = (search || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchesTab = tab === "all" || s.status === tab;
      const matchesSearch =
        !combinedSearch ||
        s.name.toLowerCase().includes(combinedSearch) ||
        s.email.toLowerCase().includes(combinedSearch) ||
        s.location.toLowerCase().includes(combinedSearch);
      return matchesTab && matchesSearch;
    });
  }, [students, tab, combinedSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleRejectSubmit = (e) => {
    e.preventDefault();
    updateStudentStatus(rejectTarget.id, "rejected", reason);
    setRejectTarget(null);
    setReason("");
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    await updateStudentStatus(
      confirmAction.student.id,
      confirmAction.status,
      confirmAction.reason || ""
    );
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Student Verification Center
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Students require admin approval before accessing internships and applying.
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

      {/* Tabs & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => {
            const count =
              t === "all"
                ? students.length
                : students.filter((s) => s.status === t).length;
            return (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  tab === t
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {t} ({count})
              </button>
            );
          })}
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
            placeholder="Filter students..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Education &amp; Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataLoading && students.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                    Loading students...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                    No students match the selected filter.
                  </td>
                </tr>
              ) : (
                paginated.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{s.name}</p>
                      <p className="text-slate-500">{s.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-800">{s.education}</p>
                      <p className="text-slate-500">{s.location}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewStudent(s)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" /> Preview
                        </button>
                        {s.status !== "approved" && s.status !== "blocked" && (
                          <button
                            type="button"
                            onClick={() => updateStudentStatus(s.id, "approved")}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1.5 font-semibold text-white hover:bg-emerald-700"
                          >
                            Approve
                          </button>
                        )}
                        {s.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => setRejectTarget(s)}
                            className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            Reject
                          </button>
                        )}
                        {s.status === "blocked" ? (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                student: s,
                                status: "active",
                                title: "Unblock Student",
                                message: `Restore active access for ${s.name}?`,
                              })
                            }
                            className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            Unblock
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                student: s,
                                status: "blocked",
                                reason: "Blocked by administrator",
                                title: "Block Student",
                                message: `Block ${s.name} from accessing SHADENZA?`,
                              })
                            }
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-100"
                          >
                            Block
                          </button>
                        )}
                      </div>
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

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewStudent)}
        onClose={() => setPreviewStudent(null)}
        title={previewStudent?.name}
        subtitle={previewStudent?.email}
        size="lg"
      >
        {previewStudent && (
          <div className="space-y-4 text-xs">
            {previewStudent.headline && (
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="font-semibold text-slate-500">Headline</p>
                <p className="mt-1 text-slate-900">{previewStudent.headline}</p>
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="font-semibold text-slate-500">Education</p>
                <p className="mt-1 text-slate-900">
                  {previewStudent.education}
                  {previewStudent.graduationYear ? ` (${previewStudent.graduationYear})` : ""}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="font-semibold text-slate-500">Location &amp; Availability</p>
                <p className="mt-1 text-slate-900">
                  {previewStudent.location}
                  {previewStudent.availability ? ` • ${previewStudent.availability}` : ""}
                </p>
              </div>
            </div>

            <div>
              <p className="font-semibold text-slate-700">Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {previewStudent.skills.length === 0 ? (
                  <p className="text-slate-400">No skills listed.</p>
                ) : (
                  previewStudent.skills.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700"
                    >
                      {sk}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="font-semibold text-slate-700">Resume / Portfolio</p>
              {previewStudent.resumeUrl ? (
                <a
                  href={previewStudent.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                >
                  Open Resume Document <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <p className="text-slate-400">No resume provided.</p>
              )}
              {previewStudent.portfolioUrl && (
                <div>
                  <a
                    href={previewStudent.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                  >
                    Open Portfolio <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
              {previewStudent.linkedinUrl && (
                <div>
                  <a
                    href={previewStudent.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                  >
                    LinkedIn Profile <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
              {previewStudent.githubUrl && (
                <div>
                  <a
                    href={previewStudent.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                  >
                    GitHub Profile <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>

            {previewStudent.rejectionReason && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-800">
                <p className="font-semibold">Rejection / Block Reason</p>
                <p className="mt-0.5">{previewStudent.rejectionReason}</p>
              </div>
            )}

            <div>
              <p className="font-semibold text-slate-700">Verification History</p>
              <ul className="mt-2 space-y-1.5 border-l-2 border-slate-200 pl-3 text-slate-600">
                {previewStudent.history.map((h, idx) => (
                  <li key={idx}>{h}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Reason Modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Student Verification"
        subtitle={rejectTarget ? `Provide a clear reason for ${rejectTarget.name}` : ""}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <textarea
            required
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Resume link is inaccessible or academic details incomplete."
            className="w-full rounded-lg border border-slate-200 p-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
      {/* Confirm Block / Unblock Modal */}
      <Modal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={confirmAction?.title}
        subtitle={confirmAction?.student?.email}
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-700">{confirmAction?.message}</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmAction}
              className={`rounded-lg px-4 py-2 font-semibold text-white ${
                confirmAction?.status === "blocked"
                  ? "bg-rose-600 hover:bg-rose-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              Confirm
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
