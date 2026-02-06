import React, { useEffect, useState } from "react";
import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import SchedulingPage from "./pages/SchedulingPage/SchedulingPage.jsx"; // for bg behavior
import AdminPage from "./pages/AdminPage/AdminPage"; // used for root fallback (legacy)
import Sidebar from "./components/Sidebar/Sidebar.jsx";
import LoginPage from "./pages/LoginPage/LoginPage.jsx";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute.jsx";
import { routesConfig } from "./routes/routesConfig.jsx";
import { getPublicTenantProfile } from "./services/apiService";
import HomePage from "./pages/Public/HomePage.jsx";

const SuperAdminRoute = ({ children }) => {
  const { user, authLoading } = useAuth();
  if (authLoading) {
    return <div className="text-center p-8">Verificando permissões...</div>;
  }
  if (user && user.role === "superAdmin") {
    return children;
  }
  return <Navigate to={user ? "/admin" : "/login"} />;
};

function App() {
  // Removido uso direto de user para rota raiz pública
  const { user } = useAuth();
  const location = useLocation();
  const isSchedulingPage = location.pathname.startsWith("/c/");
  // Routes that are wrapped by a layout already rendering sidebar/header
  const hasOwnLayoutHeader =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/super-admin") ||
    location.pathname.startsWith("/account") ||
    location.pathname.startsWith("/manager") ||
    location.pathname.startsWith("/rosters") ||
    location.pathname.startsWith("/public/");

  // Show sidebar for authenticated users (except on scheduling pages or public pages)
  const showSidebar =
    user &&
    !isSchedulingPage &&
    !location.pathname.startsWith("/public/") &&
    location.pathname !== "/login";

  const [tenantBgColor, setTenantBgColor] = useState(null);
  const [tenantBgImage, setTenantBgImage] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved === "true";
  });

  // Listen for sidebar toggle events
  useEffect(() => {
    const handleSidebarToggle = () => {
      const saved = localStorage.getItem("sidebarCollapsed");
      setSidebarCollapsed(saved === "true");
    };
    window.addEventListener("sidebarToggle", handleSidebarToggle);
    return () =>
      window.removeEventListener("sidebarToggle", handleSidebarToggle);
  }, []);

  useEffect(() => {
    const fetchTenantBg = async () => {
      if (isSchedulingPage) {
        const match = location.pathname.match(/^\/c\/([^/]+)/);
        const slug = match ? match[1] : null;
        if (slug) {
          try {
            const profile = await getPublicTenantProfile(slug);
            setTenantBgColor(
              profile?.publicProfile?.backgroundColor || "#e9f4fa",
            );
            setTenantBgImage(
              profile?.publicProfile?.backgroundImageUrl || null,
            );
          } catch {
            setTenantBgColor("#e9f4fa");
            setTenantBgImage(null);
          }
        } else {
          setTenantBgColor("#e9f4fa");
          setTenantBgImage(null);
        }
      } else {
        setTenantBgColor(null);
        setTenantBgImage(null);
      }
    };
    fetchTenantBg();
  }, [location.pathname, isSchedulingPage]);

  // Only show the global header when page doesn't have its own layout header
  const appBgStyle = isSchedulingPage
    ? tenantBgImage
      ? {
          backgroundColor: tenantBgColor || "#e9f4fa",
          backgroundImage: `url(${tenantBgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }
      : { backgroundColor: tenantBgColor || "#e9f4fa" }
    : {};

  return (
    <div className="App flex min-h-screen" style={appBgStyle}>
      {showSidebar && <Sidebar />}
      <div
        className={`flex-grow flex flex-col transition-all duration-300 ${showSidebar ? (sidebarCollapsed ? "lg:ml-20" : "lg:ml-64") : ""}`}
      >
        {hasOwnLayoutHeader ? (
          // Layout components (Admin/SuperAdmin) already include their own main + header
          <Routes>
            {routesConfig.map((r) => {
              if (r.public)
                return <Route key={r.path} path={r.path} element={r.element} />;
              if (r.role === "superAdmin")
                return (
                  <Route
                    key={r.path}
                    path={r.path}
                    element={<SuperAdminRoute>{r.element}</SuperAdminRoute>}
                  />
                );
              return (
                <Route
                  key={r.path}
                  path={r.path}
                  element={<ProtectedRoute>{r.element}</ProtectedRoute>}
                />
              );
            })}
            {/* Root agora sempre mostra homepage pública definida em routesConfig */}
            <Route
              path="/"
              element={routesConfig.find((r) => r.path === "/")?.element}
            />
          </Routes>
        ) : (
          <main
            className={`flex-grow ${
              location.pathname === "/" ? "" : "p-4 md:p-10"
            }`}
          >
            <Routes>
              {routesConfig.map((r) => {
                if (r.public)
                  return (
                    <Route key={r.path} path={r.path} element={r.element} />
                  );
                if (r.role === "superAdmin")
                  return (
                    <Route
                      key={r.path}
                      path={r.path}
                      element={<SuperAdminRoute>{r.element}</SuperAdminRoute>}
                    />
                  );
                return (
                  <Route
                    key={r.path}
                    path={r.path}
                    element={<ProtectedRoute>{r.element}</ProtectedRoute>}
                  />
                );
              })}
              <Route
                path="/"
                element={routesConfig.find((r) => r.path === "/")?.element}
              />
            </Routes>
          </main>
        )}
      </div>
    </div>
  );
}

export default App;
