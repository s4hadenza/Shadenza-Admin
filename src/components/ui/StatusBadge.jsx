const STYLES = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  published: "bg-emerald-50 text-emerald-700 border-emerald-200",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  shortlisted: "bg-indigo-50 text-indigo-700 border-indigo-200",
  applied: "bg-sky-50 text-sky-700 border-sky-200",
  investigating: "bg-indigo-50 text-indigo-700 border-indigo-200",
  paused: "bg-slate-100 text-slate-700 border-slate-200",
  unpublished: "bg-slate-100 text-slate-700 border-slate-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
  blocked: "bg-rose-100 text-rose-800 border-rose-300",
  closed: "bg-rose-50 text-rose-700 border-rose-200",
  open: "bg-amber-50 text-amber-700 border-amber-200",
  resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function StatusBadge({ status }) {
  const key = (status || "pending").toLowerCase();
  const cls = STYLES[key] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${cls}`}
    >
      {status}
    </span>
  );
}
