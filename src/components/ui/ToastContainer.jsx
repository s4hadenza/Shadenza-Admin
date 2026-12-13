import { CheckCircle2, Info, X, AlertTriangle } from "lucide-react";
import { useAdmin } from "../../context/AdminContext";

export default function ToastContainer() {
  const { toasts, dismissToast } = useAdmin();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => {
        const Icon =
          t.type === "error"
            ? AlertTriangle
            : t.type === "info"
            ? Info
            : CheckCircle2;
        const color =
          t.type === "error"
            ? "border-rose-200 bg-rose-50 text-rose-800"
            : t.type === "info"
            ? "border-indigo-200 bg-indigo-50 text-indigo-800"
            : "border-emerald-200 bg-emerald-50 text-emerald-800";

        return (
          <div
            key={t.id}
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg ${color}`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="ml-2 opacity-60 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
