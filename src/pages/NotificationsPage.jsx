import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import { useAdmin } from "../context/AdminContext";

export default function NotificationsPage() {
  const { notifications, dataLoading, dataError, refreshAdminData, markNotificationRead, markAllNotificationsRead } = useAdmin();
  const [filter, setFilter] = useState("all"); // all | unread
  const navigate = useNavigate();

  const items =
    filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Notification Center
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Student registrations, organization requests, submissions, and disputes
          </p>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <CheckCheck className="h-4 w-4 text-indigo-600" />
          Mark all as read
        </button>
      </div>

      <div className="flex gap-1.5">
        {["all", "unread"].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
              filter === f
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="admin-card divide-y divide-slate-100">
        {dataError && (
          <div className="flex items-center justify-between border-b border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <span>{dataError}</span>
            <button type="button" onClick={refreshAdminData} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}
        {dataLoading && notifications.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            Loading notifications...
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No notifications to display.
          </div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`flex flex-wrap items-center justify-between gap-4 p-4 ${
                !n.read ? "bg-indigo-50/40" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg ${
                    !n.read
                      ? "bg-indigo-100 text-indigo-600"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{n.time}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Mark read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    navigate(n.link);
                  }}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                >
                  Open
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
