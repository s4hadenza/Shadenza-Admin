import { useState } from "react";
import { Lock, Mail, ArrowRight } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import { adminApi } from "../services/api";
import Modal from "../components/ui/Modal";

export default function LoginPage() {
  const { loginAdmin, addToast } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await loginAdmin(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    await adminApi.forgotPassword(resetEmail).catch(() => {});
    setResetSent(true);
    addToast("Password reset instructions sent if the account is authorized.", "info");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <img
            src="/shadenza-logo.jpg"
            alt="SHADENZA logo"
            className="mx-auto h-14 w-14 rounded-2xl border border-slate-200 object-cover shadow-sm"
          />
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
            SHADENZA Control Center
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Restricted access for authorized platform administrators
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Admin Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shadenza.com"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetEmail(email);
                  setResetSent(false);
                  setForgotOpen(true);
                }}
                className="text-xs font-medium text-indigo-600 hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <span>{loading ? "Authenticating..." : "Sign In"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 border-t border-slate-100 pt-4 text-center text-[11px] text-slate-400">
          Only two explicitly authorized admin accounts are permitted. Session
          validation is enforced by the backend.
        </p>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Admin Password"
        subtitle="Enter your authorized administrator email"
      >
        {resetSent ? (
          <div className="space-y-4 text-sm text-slate-600">
            <p>
              If <strong className="text-slate-900">{resetEmail}</strong> is an
              authorized admin account, reset instructions have been sent.
            </p>
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleForgot} className="space-y-4">
            <input
              required
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="admin@shadenza.com"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Send Reset Instructions
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
