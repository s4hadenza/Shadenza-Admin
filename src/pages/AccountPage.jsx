import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import { AUTHORIZED_ADMIN_SLOTS } from "../data/mockAdminData";

export default function AccountPage() {
  const { adminUser, addToast } = useAdmin();
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    if (newPass.length < 8) {
      addToast("New password must be at least 8 characters.", "error");
      return;
    }
    setCurrentPass("");
    setNewPass("");
    addToast("Password update request ready for backend verification.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Admin Account &amp; Security
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Manage your administrator profile and review authorized admin access slots
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="admin-card p-6">
          <h2 className="text-sm font-semibold text-slate-900">Current Session</h2>
          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-500">Name</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {adminUser?.name || "SHADENZA Admin"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-500">Email</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {adminUser?.email}
              </p>
            </div>
          </div>

          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Authorized Admin Policy (Max 2 Accounts)
          </h3>
          <div className="mt-3 space-y-2">
            {AUTHORIZED_ADMIN_SLOTS.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">{slot.label}</p>
                  <p className="text-slate-500">{slot.emailPlaceholder}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                  <ShieldCheck className="h-3 w-3" /> Configured
                </span>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handlePasswordUpdate} className="admin-card space-y-4 p-6">
          <h2 className="text-sm font-semibold text-slate-900">Change Password</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Current Password
            </label>
            <input
              required
              type="password"
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              New Password (min 8 chars)
            </label>
            <input
              required
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
