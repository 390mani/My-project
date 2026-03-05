import React, { useEffect, useState } from "react";
import AdminPanel from "./components/Admin";
import AdminLogin from "./components/AdminLogin";
import { getProfile } from "./components/api";

const App = () => {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      try {
        const data = await getProfile();
        const user = data.user || null;
        if (user?.role === "admin") {
          localStorage.setItem("user", JSON.stringify(user));
          setIsAdmin(true);
        } else {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setIsAdmin(false);
        }
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-700 font-medium">Checking admin session...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return <AdminLogin onLoginSuccess={() => setIsAdmin(true)} />;
  }

  return <AdminPanel />;
};

export default App;
