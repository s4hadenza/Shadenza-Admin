import { useMemo, useState } from "react";
import { ExternalLink, Eye, Search } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import StatusBadge from "../components/ui/StatusBadge";
import Modal from "../components/ui/Modal";
import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 5;

export default function OrganizationsPage() {
  const { organizations, internships, dataLoading, dataError, refreshAdminData, globalSearch, updateOrganizationStatus } = useAdmin();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);

  const q = (search || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return organizations.filter((o) => {
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      const matchSearch =
        !q ||
        o.name.toLowerCase().includes(q) ||
        o.workEmail.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [organizations, statusFilter, q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    await updateOrganizationStatus(rejectTarget.id, "rejected", reason);
    setRejectTarget(null);
    setReason("");
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    await updateOrganizationStatus(confirmAction.org.id, confirmAction.status);
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Organization Management
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Organizations require admin approval before posting internships.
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
          {["all", "pending", "approved", "rejected", "blocked"].map((st) => (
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
            placeholder="Search organizations..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Verification Document</th>
                <th className="px-4 py-3">Internships</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataLoading && organizations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Loading organizations...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    No organizations match the selected filter.
                  </td>
                </tr>
              ) : (
                paginated.map((org) => (
                <tr key={org.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{org.name}</p>
                    <p className="text-slate-500">{org.workEmail}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-slate-700">{org.docType}</p>
                    {org.verificationDocUrl && (
                      <a
                        href={org.verificationDocUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                      >
                        Preview <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {org.activeInternships} active / {org.internshipsCount} total
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={org.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedOrg(org)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" /> Details
                      </button>
                      {org.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => updateOrganizationStatus(org.id, "approved")}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1.5 font-semibold text-white hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                      )}
                      {org.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => setRejectTarget(org)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Reject
                        </button>
                      )}
                      {org.status === "blocked" && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              org,
                              status: "approved",
                              title: "Unblock Organization",
                              message: `Restore approved status for ${org.name}?`,
                            })
                          }
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          Unblock
                        </button>
                      )}
                      {(org.status === "pending" || org.status === "approved") && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              org,
                              status: "blocked",
                              title: "Block Organization",
                              message: `Block ${org.name}? All its internships will be hidden from public view.`,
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

      <Modal
        open={Boolean(selectedOrg)}
        onClose={() => setSelectedOrg(null)}
        title={selectedOrg?.name}
        subtitle={selectedOrg?.workEmail}
        size="lg"
      >
        {selectedOrg && (
          <div className="space-y-4 text-xs">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="font-semibold text-slate-500">About</p>
              <p className="mt-1 text-slate-800">{selectedOrg.about || "Not provided"}</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="font-semibold text-slate-500">Website</p>
                {selectedOrg.website ? (
                  <a
                    href={selectedOrg.website}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-indigo-600 hover:underline"
                  >
                    {selectedOrg.website} <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <p className="mt-1 text-slate-400">Not provided</p>
                )}
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="font-semibold text-slate-500">Verification Document</p>
                <p className="mt-1 text-slate-800">{selectedOrg.docType}</p>
              </div>
            </div>
            <div>
              <p className="font-semibold text-slate-700">Organization Internships</p>
              <div className="mt-2 space-y-2">
                {internships.filter((i) => i.organizationId === selectedOrg.id).length === 0 ? (
                  <p className="text-slate-400">No internships posted yet.</p>
                ) : (
                  internships
                    .filter((i) => i.organizationId === selectedOrg.id)
                    .map((i) => (
                      <div
                        key={i.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5"
                      >
                        <span className="font-medium text-slate-900">{i.title}</span>
                        <StatusBadge status={i.status} />
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Organization"
        subtitle={rejectTarget ? `Provide a rejection reason for ${rejectTarget.name}` : ""}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <textarea
            required
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Verification documents incomplete or domain mismatch."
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
        subtitle={confirmAction?.org?.workEmail}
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
