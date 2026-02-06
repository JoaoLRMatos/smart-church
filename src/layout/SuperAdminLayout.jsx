import React, { useMemo, useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function SuperAdminLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const tabs = useMemo(
    () => [
      { path: "/super-admin/tenants", label: "Tenants", id: "tenants" },
      { path: "/super-admin/whatsapp", label: "WhatsApp", id: "whatsapp" },
      { path: "/super-admin/users", label: "Usuários", id: "users" },
    ],
    [],
  );
  const active = tabs.find((t) => location.pathname.startsWith(t.path))?.id;
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  // Close mobile menu on route change, outside click, or ESC
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#e9f4fa]">
      <div className="flex-1 w-full mx-auto max-w-7xl px-4 md:px-10 py-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h1 className="text-3xl font-bold text-[#1801ad]">Super Admin</h1>
          {/* Desktop tabs */}
          <nav
            className="hidden md:flex flex-wrap gap-2"
            aria-label="Seções Super Admin"
          >
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => navigate(t.path)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all shadow-sm ${
                  active === t.id
                    ? "bg-[#5170ff] text-white border-[#5170ff]"
                    : "bg-white text-[#1801ad] border-blue-200 hover:border-[#5170ff]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          {/* Mobile dropdown */}
          <div className="md:hidden relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMobileOpen((o) => (o ? false : true))}
              aria-expanded={mobileOpen}
              aria-controls="sa-mobile-menu"
              className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-medium text-[#1801ad] shadow-sm hover:border-[#5170ff]"
            >
              {tabs.find((t) => t.id === active)?.label || "Seções"}
              <svg
                className={`h-4 w-4 transition-transform ${
                  mobileOpen ? "rotate-180" : ""
                }`}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {mobileOpen && (
              <div
                id="sa-mobile-menu"
                className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden z-20"
              >
                <ul className="py-1 text-sm">
                  {tabs.map((t) => (
                    <li key={t.id}>
                      <button
                        onClick={() => {
                          navigate(t.path);
                          setMobileOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 hover:bg-slate-100 ${
                          active === t.id
                            ? "text-[#5170ff] font-semibold"
                            : "text-slate-700"
                        }`}
                      >
                        {t.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
