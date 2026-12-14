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
  const [resetStep, setResetStep] = useState("email"); // email | otp | password | done
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState("");

  const openForgotModal = () => {
    setResetEmail(email);
    setResetOtp("");
    setResetToken("");
    setNewPassword("");
    setConfirmPassword("");
    setResetStep("email");
    setResetError("");
    setForgotOpen(true);
  };

  const getApiErrorMessage = (err, fallback) => {
    const isNetworkDown =
      !err.response ||
      err.code === "ERR_NETWORK" ||
      (err.message && err.message.includes("Network"));
    return (
      err.response?.data?.message ||
      (isNetworkDown ? "Unable to reach authentication server." : fallback)
    );
  };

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
    setResetError("");
    setResetLoading(true);
    try {
      await adminApi.forgotPassword(resetEmail);
      setResetStep("otp");
      addToast("6-digit verification code sent if the email is registered.", "info");
    } catch (err) {
      setResetError(getApiErrorMessage(err, "Failed to send verification code."));
    } finally {
      setResetLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setResetError("");
    setResetLoading(true);
    try {
      const res = await adminApi.verifyResetOtp(resetEmail, resetOtp.trim());
      const token = res?.data?.resetToken || res?.data?.token || "";
      if (!token) {
        setResetError("Reset token was not returned by the server.");
        return;
      }
      setResetToken(token);
      setResetStep("password");
      addToast("OTP verified. Enter your new password.");
    } catch (err) {
      setResetError(getApiErrorMessage(err, "Invalid or expired OTP."));
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError("");
    if (newPassword !== confirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }
    setResetLoading(true);
    try {
      await adminApi.resetPassword({ token: resetToken, newPassword });
      setResetStep("done");
      addToast("Admin password reset successfully.");
    } catch (err) {
      setResetError(getApiErrorMessage(err, "Failed to reset password."));
    } finally {
      setResetLoading(false);
    }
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
                onClick={openForgotModal}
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
        subtitle={
          resetStep === "email"
            ? "Step 1 of 3: Enter your authorized administrator Gmail"
            : resetStep === "otp"
            ? `Step 2 of 3: Enter the 6-digit code sent to ${resetEmail}`
            : resetStep === "password"
            ? "Step 3 of 3: Set a strong new password"
            : "Password updated"
        }
      >
        {resetStep === "done" ? (
          <div className="space-y-4 text-sm text-slate-600">
            <p>
              Your password for <strong className="text-slate-900">{resetEmail}</strong> has been
              reset successfully. You can now sign in with your new password.
            </p>
            <button
              type="button"
              onClick={() => {
                setEmail(resetEmail);
                setPassword("");
                setForgotOpen(false);
              }}
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Back to Sign In
            </button>
          </div>
        ) : resetStep === "otp" ? (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <input
              required
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={resetOtp}
              onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 6-digit OTP from Gmail"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-center text-sm font-semibold tracking-[0.35em] text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            {resetError && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {resetError}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setResetError("");
                  setResetStep("email");
                }}
                className="rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Change Email
              </button>
              <button
                type="submit"
                disabled={resetLoading || resetOtp.length !== 6}
                className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {resetLoading ? "Verifying..." : "Verify Code"}
              </button>
            </div>
          </form>
        ) : resetStep === "password" ? (
          <form onSubmit={handleResetPassword} className="space-y-3">
            <input
              required
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 8 chars, upper, lower, number, symbol)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            <input
              required
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            {resetError && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {resetError}
              </p>
            )}
            <button
              type="submit"
              disabled={resetLoading}
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {resetLoading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgot} className="space-y-4">
            <input
              required
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="Enter authorized admin Gmail"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            {resetError && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {resetError}
              </p>
            )}
            <button
              type="submit"
              disabled={resetLoading}
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {resetLoading ? "Sending..." : "Send 6-Digit Code"}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
