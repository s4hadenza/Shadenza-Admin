import { useState } from "react";
import { ArrowRight, Lock, Mail, Shield } from "lucide-react";
import { adminApi } from "../services/api";

export default function AdminLogin({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await adminApi.login(email, password);
      onLoginSuccess(res.user || { name: "SHADENZA Admin", email, role: "admin" }, false);
    } catch (err) {
      const msg = err?.message || "";
      const isNetworkDown =
        err instanceof TypeError ||
        msg.includes("Failed to fetch") ||
        msg.includes("Load failed") ||
        msg.includes("NetworkError");

      // If Express backend is unreachable locally, allow Demo Preview Mode across all browsers (Safari/Chrome/Firefox)
      if (isNetworkDown) {
        onLoginSuccess(
          {
            name: "SHADENZA Admin",
            email: email || "admin@shadenza.com",
            role: "admin",
          },
          true
        );
      } else {
        setError(msg || "Invalid admin credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-cosmic-bg flex min-h-screen items-center justify-center px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#0b1120]/90 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
            SHADENZA Admin
          </h1>
          <p className="mt-1.5 text-xs text-slate-400">
            Private control center for authorized administrators only
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Admin Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shadenza.com"
                className="w-full rounded-xl border border-white/10 bg-[#050811]/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-[#050811]/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-gradient-brand flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white transition-all disabled:opacity-50"
          >
            <span>{loading ? "Signing in..." : "Sign In to Admin Panel"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
