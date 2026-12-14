import { useMemo, useState } from "react";
import { Eye, Search } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import StatusBadge from "../components/ui/StatusBadge";
import Modal from "../components/ui/Modal";
import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 5;

export default function InternshipsPage() {
  const { internships, dataLoading, dataError, refreshAdminData, globalSearch, updateInternshipStatus } = useAdmin();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);

  const q = (search || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return internships.filter((item) => {
      const matchStatus = statusFilter === "all" || item.status === statusFilter;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.organizationName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [internships, statusFilter, q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    await updateInternshipStatus(rejectTarget.id, "rejected", reason);
    setRejectTarget(null);
    setReason("");
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    await updateInternshipStatus(confirmAction.item.id, confirmAction.status);
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Internship Moderation
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Review pending submissions and manage published, paused, or closed internships.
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["all", "pending_review", "published", "paused", "closed", "rejected"].map((st) => (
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
            placeholder="Search internships..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Internship</th>
                <th className="px-4 py-3">Mode &amp; Stipend</th>
                <th className="px-4 py-3">Applicants</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataLoading && internships.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Loading internships...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    No internships match the selected filter.
                  </td>
                </tr>
              ) : (
                paginated.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="text-slate-500">
                      {item.organizationName} • {item.category}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {item.mode} • {item.stipend}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {item.applicantsCount}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" /> Review
                      </button>
                      {item.status !== "published" && item.status !== "closed" && item.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => updateInternshipStatus(item.id, "published")}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1.5 font-semibold text-white hover:bg-emerald-700"
                        >
                          Publish
                        </button>
                      )}
                      {item.status === "pending_review" && (
                        <button
                          type="button"
                          onClick={() => setRejectTarget(item)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Reject
                        </button>
                      )}
                      {item.status === "published" && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              item,
                              status: "paused",
                              title: "Pause Internship",
                              message: `Pause "${item.title}"? Students will not see it publicly while paused.`,
                            })
                          }
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Pause
                        </button>
                      )}
                      {item.status !== "closed" && item.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              item,
                              status: "closed",
                              title: "Close Internship",
                              message: `Close "${item.title}" permanently? Closed internships cannot be reopened.`,
                            })
                          }
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Close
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

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title}
        subtitle={selected ? `${selected.organizationName} • ${selected.location}` : ""}
        size="lg"
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Mode</p>
                <p className="mt-0.5 font-semibold text-slate-900">{selected.mode}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Stipend</p>
                <p className="mt-0.5 font-semibold text-slate-900">{selected.stipend}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Duration</p>
                <p className="mt-0.5 font-semibold text-slate-900">{selected.duration}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Openings</p>
                <p className="mt-0.5 font-semibold text-slate-900">{selected.openings}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Deadline</p>
                <p className="mt-0.5 font-semibold text-slate-900">{selected.applicationDeadline || "N/A"}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Category</p>
                <p className="mt-0.5 font-semibold text-slate-900">{selected.category}</p>
              </div>
            </div>
            <div>
              <p className="font-semibold text-slate-700">Role Description</p>
              <p className="mt-1 leading-relaxed text-slate-600">{selected.description}</p>
            </div>
            {selected.responsibilities?.length > 0 && (
              <div>
                <p className="font-semibold text-slate-700">Responsibilities</p>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-600">
                  {selected.responsibilities.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <p className="font-semibold text-slate-700">Required Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selected.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Internship"
        subtitle={rejectTarget ? `Provide a rejection reason for ${rejectTarget.title}` : ""}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <textarea
            required
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Role description or stipend details are incomplete."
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

      <Modal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={confirmAction?.title}
        subtitle={confirmAction?.item?.organizationName}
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
              className="rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-700"
            >
              Confirm
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
