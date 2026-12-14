import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import { adminApi } from "../services/api";

export default function AccountPage() {
  const { adminUser, addToast } = useAdmin();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    setSaving(true);
    try {
      await adminApi.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      addToast("Password updated successfully.");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Failed to change password. Ensure current password is correct.";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Admin Account &amp; Security
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Manage your administrator profile and review authorized admin access policy
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="admin-card p-6">
          <h2 className="text-sm font-semibold text-slate-900">Current Session</h2>
          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-500">Name</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {adminUser?.fullName || adminUser?.name || "SHADENZA Admin"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-500">Email</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {adminUser?.email}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-500">Role &amp; Status</p>
              <p className="mt-0.5 font-semibold capitalize text-slate-900">
                {adminUser?.role} • {adminUser?.accountStatus || "active"}
              </p>
            </div>
          </div>

          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Authorized Admin Policy (Max 2 Accounts)
          </h3>
          <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs">
            <div>
              <p className="font-semibold text-slate-900">Backend Allowlist Enforced</p>
              <p className="text-slate-500">
                Only explicitly allowlisted administrator accounts can sign in and access admin APIs.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
              <ShieldCheck className="h-3 w-3" /> Active
            </span>
          </div>
        </div>

        <form onSubmit={handlePasswordUpdate} className="admin-card space-y-4 p-6">
          <h2 className="text-sm font-semibold text-slate-900">Change Password</h2>
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Current Password
            </label>
            <input
              required
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              New Password (min 8 chars, upper, lower, number, symbol)
            </label>
            <input
              required
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
