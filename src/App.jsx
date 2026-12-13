import { useState } from "react";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import { adminApi } from "./services/api";

export default function App() {
  const [admin, setAdmin] = useState(null);
  const [isDemo, setIsDemo] = useState(true);

  const handleLoginSuccess = (user, demoMode) => {
    setAdmin(user);
    setIsDemo(demoMode);
  };

  const handleLogout = async () => {
    if (!isDemo) {
      await adminApi.logout().catch(() => {});
    }
    setAdmin(null);
  };

  if (!admin) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <AdminDashboard admin={admin} isDemo={isDemo} onLogout={handleLogout} />
  );
}
