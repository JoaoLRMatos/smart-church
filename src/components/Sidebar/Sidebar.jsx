import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  HomeIcon,
  CalendarIcon,
  UserGroupIcon,
  SwatchIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
  ShieldCheckIcon,
  UserCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  Bars3Icon,
} from "@heroicons/react/24/outline";
import { useState, useEffect } from "react";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    // Se não há preferência salva, começa colapsado
    return saved !== null ? saved === "true" : true;
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("sidebarCollapsed", collapsed);
    // Dispatch event para que App.jsx possa atualizar a margem
    window.dispatchEvent(new Event("sidebarToggle"));
  }, [collapsed]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Menu items para rosters (removido Pessoas e Setores - agora em Configurações)
  const rosterMenuItems = [
    { path: "/rosters", icon: HomeIcon, label: "Dashboard" },
    { path: "/rosters/calendar", icon: CalendarIcon, label: "Calendário" },
    { path: "/rosters/reports", icon: ChartBarIcon, label: "Relatórios" },
  ];

  // Sub-items para Configurações de Escalas
  const settingsSubItems = [
    { path: "/rosters/persons", icon: UserGroupIcon, label: "Pessoas" },
    { path: "/rosters/sectors", icon: SwatchIcon, label: "Setores" },
  ];

  const isActive = (path) => {
    if (path === "/rosters") {
      return location.pathname === "/rosters";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[#5170ff] text-white rounded-lg shadow-lg"
      >
        <Bars3Icon className="w-6 h-6" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-[#0cc0df] via-[#5170ff] to-[#1801ad] text-white shadow-xl transition-all duration-300 z-50 ${
          collapsed ? "w-20" : "w-64"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex flex-col h-full">
          {/* Logo e Toggle */}
          <div
            className={`flex items-center ${collapsed ? "justify-center" : "justify-between"} p-4 border-b border-white/10`}
          >
            <Link to="/" className="flex items-center gap-2">
              <img
                className={`object-contain drop-shadow transition-all ${collapsed ? "h-8" : "h-10"}`}
                src="/Epafras5.png"
                alt="logo"
              />
            </Link>
            {!collapsed && (
              <button
                onClick={() => setCollapsed(!collapsed)}
                className="p-2 hover:bg-white/10 rounded-lg transition"
              >
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Botão de expandir quando colapsado */}
          {collapsed && (
            <div className="px-2 py-2 border-b border-white/10">
              <button
                onClick={() => setCollapsed(!collapsed)}
                className="w-full p-2 hover:bg-white/10 rounded-lg transition flex items-center justify-center"
                title="Expandir menu"
              >
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* User Info */}
          {!collapsed && user && (
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <UserCircleIcon className="w-10 h-10" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{user.name}</p>
                  <p className="text-xs text-white/70 truncate">{user.email}</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-2">
            {/* Roster Menu */}
            {user && (
              <>
                {!collapsed && (
                  <div className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">
                    Sistema de Escalas
                  </div>
                )}
                {rosterMenuItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive(item.path)
                        ? "bg-white text-[#1801ad] shadow-lg"
                        : "hover:bg-white/10"
                    }`}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && (
                      <span className="text-sm font-medium">{item.label}</span>
                    )}
                  </Link>
                ))}

                {/* Configurações de Escalas - Menu Suspenso */}
                <div className="mt-4">
                  <button
                    onClick={() => setSettingsOpen(!settingsOpen)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                      location.pathname.startsWith("/rosters/persons") ||
                      location.pathname.startsWith("/rosters/sectors")
                        ? "bg-white text-[#1801ad] shadow-lg"
                        : "hover:bg-white/10"
                    }`}
                    title={collapsed ? "Configurações de Escalas" : undefined}
                  >
                    <Cog6ToothIcon className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && (
                      <>
                        <span className="text-sm font-medium flex-1 text-left">
                          Config. Escalas
                        </span>
                        {settingsOpen ? (
                          <ChevronUpIcon className="w-4 h-4" />
                        ) : (
                          <ChevronDownIcon className="w-4 h-4" />
                        )}
                      </>
                    )}
                  </button>

                  {/* Sub-items */}
                  {!collapsed && settingsOpen && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-white/20 pl-2">
                      {settingsSubItems.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm ${
                            isActive(item.path)
                              ? "bg-white/20 text-white"
                              : "hover:bg-white/10"
                          }`}
                        >
                          <item.icon className="w-4 h-4 flex-shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </nav>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-white/10 space-y-2">
            {/* Configurações Gerais (Admin) */}
            {user?.role === "admin" && (
              <Link
                to="/admin/settings"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive("/admin/settings")
                    ? "bg-white text-[#1801ad] shadow-lg"
                    : "hover:bg-white/10"
                }`}
                title={collapsed ? "Configurações Gerais" : undefined}
              >
                <Cog6ToothIcon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && (
                  <span className="text-sm font-medium">Config. Gerais</span>
                )}
              </Link>
            )}

            {/* Super Admin */}
            {user?.role === "superAdmin" && (
              <Link
                to="/super-admin/tenants"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive("/super-admin")
                    ? "bg-white text-[#1801ad] shadow-lg"
                    : "hover:bg-white/10"
                }`}
                title={collapsed ? "Super Admin" : undefined}
              >
                <ShieldCheckIcon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && (
                  <span className="text-sm font-medium">Super Admin</span>
                )}
              </Link>
            )}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-all text-left"
              title={collapsed ? "Sair" : undefined}
            >
              <ArrowLeftOnRectangleIcon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="text-sm font-medium">Sair</span>}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
