// src/components/Header/Header.jsx

import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  FiHome,
  FiCalendar,
  FiSettings,
  FiUser,
  FiShield,
} from "react-icons/fi";

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const onHome = location.pathname === "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileMenuRef = useRef(null);

  // Fecha o menu ao navegar, clicar fora ou apertar ESC
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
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

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header
      className="w-full sticky top-0 z-30 shadow-sm"
      style={{
        background:
          "linear-gradient(90deg, #0cc0df 0%, #5170ff 60%, #1801ad 100%)",
      }}
    >
      <div className="relative mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 flex h-14 items-center justify-between">
        {/* Logo */}
        <Link to={"/"} className="flex items-center gap-2">
          <img
            className="h-10 object-contain drop-shadow"
            src="/Epafras5.png"
            alt="logo-wifire"
          />
        </Link>

        {/* Navegação */}
        <nav aria-label="Global" className="hidden md:block">
          {user ? (
            <ul className="flex items-center gap-6 text-sm">
              {user.role === "manager" ? (
                <>
                  <li>
                    <Link
                      to="/manager"
                      className="flex items-center gap-1 font-semibold"
                      style={{ color: "#fff" }}
                    >
                      <FiHome style={{ color: "#0cc0df" }} /> Gestor
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/my-managed-sectors"
                      className="flex items-center gap-1 font-semibold"
                      style={{ color: "#fff" }}
                    >
                      <FiSettings style={{ color: "#0cc0df" }} /> Meus Setores
                    </Link>
                  </li>
                </>
              ) : (
                <li>
                  <Link
                    to="/rosters"
                    className="flex items-center gap-1 font-semibold"
                    style={{ color: "#fff" }}
                  >
                    <FiHome style={{ color: "#0cc0df" }} /> Dashboard
                  </Link>
                </li>
              )}
              <li>
                <Link
                  to="/rosters/persons"
                  className="flex items-center gap-1 font-semibold"
                  style={{ color: "#fff" }}
                >
                  <FiUser style={{ color: "#0cc0df" }} /> Pessoas
                </Link>
              </li>
              <li>
                <Link
                  to="/rosters/sectors"
                  className="flex items-center gap-1 font-semibold"
                  style={{ color: "#fff" }}
                >
                  <FiSettings style={{ color: "#0cc0df" }} /> Setores
                </Link>
              </li>
              <li>
                <Link
                  to="/rosters/calendar"
                  className="flex items-center gap-1 font-semibold"
                  style={{ color: "#fff" }}
                >
                  <FiCalendar style={{ color: "#0cc0df" }} /> Calendário
                </Link>
              </li>
              <li>
                <Link
                  to="/rosters/reports"
                  className="flex items-center gap-1 font-semibold"
                  style={{ color: "#fff" }}
                >
                  <FiCalendar style={{ color: "#0cc0df" }} /> Relatórios
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/settings"
                  className="flex items-center gap-1 font-semibold"
                  style={{ color: "#fff" }}
                >
                  <FiSettings style={{ color: "#0cc0df" }} /> Configurações
                </Link>
              </li>
              {user.role === "superAdmin" && (
                <li>
                  <Link
                    to="/super-admin/tenants"
                    className="flex items-center gap-1 font-semibold"
                    style={{ color: "#fff" }}
                    title="Área Super Admin"
                  >
                    <FiShield style={{ color: "#0cc0df" }} /> Super Admin
                  </Link>
                </li>
              )}
            </ul>
          ) : (
            <ul className="flex items-center gap-6 text-sm">
              <li>
                <a
                  href={onHome ? "#features" : "/#features"}
                  className="font-semibold"
                  style={{ color: "#fff" }}
                >
                  Recursos
                </a>
              </li>
              <li>
                <a
                  href={onHome ? "#security" : "/#security"}
                  className="font-semibold"
                  style={{ color: "#fff" }}
                >
                  Segurança
                </a>
              </li>
              <li>
                <a
                  href={onHome ? "#contact" : "/#contact"}
                  className="font-semibold"
                  style={{ color: "#fff" }}
                >
                  Contato
                </a>
              </li>
            </ul>
          )}
        </nav>

        {/* Usuário / Login + Hamburguer */}
        <div className="flex items-center gap-3">
          {user ? (
            <UserMenu user={user} onLogout={handleLogout} />
          ) : (
            <Link
              to="/login"
              style={{ background: "#0cc0df", color: "#fff", border: "none" }}
              className="rounded-md px-4 py-1.5 text-sm font-medium hover:opacity-90 transition"
            >
              Entrar
            </Link>
          )}
          {/* Botão mobile */}
          <button
            type="button"
            aria-label="Abrir menu"
            aria-controls="mobile-menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-6 w-6"
            >
              {mobileOpen ? (
                <path
                  fillRule="evenodd"
                  d="M18.3 5.71a1 1 0 010 1.42L13.41 12l4.89 4.88a1 1 0 11-1.42 1.42L12 13.41l-4.88 4.89a1 1 0 11-1.42-1.42L10.59 12 5.7 7.12A1 1 0 117.12 5.7L12 10.59l4.88-4.89a1 1 0 011.42 0z"
                  clipRule="evenodd"
                />
              ) : (
                <>
                  <path d="M3 6h18v2H3z" />
                  <path d="M3 11h18v2H3z" />
                  <path d="M3 16h18v2H3z" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div
          ref={mobileMenuRef}
          id="mobile-menu"
          className="md:hidden absolute left-4 right-4 top-16 z-40 rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden"
        >
          <div className="p-2">
            {user ? (
              <ul className="flex flex-col divide-y divide-slate-200">
                <li>
                  <Link
                    to={user.role === "manager" ? "/manager" : "/rosters"}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                  >
                    <FiHome style={{ color: "#0cc0df" }} />
                    <span className="font-medium">
                      {user.role === "manager" ? "Gestor" : "Dashboard"}
                    </span>
                  </Link>
                </li>
                {user.role === "manager" && (
                  <li>
                    <Link
                      to="/my-managed-sectors"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                    >
                      <FiSettings style={{ color: "#0cc0df" }} />
                      <span className="font-medium">Meus Setores</span>
                    </Link>
                  </li>
                )}
                <li>
                  <Link
                    to="/rosters/persons"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                  >
                    <FiUser style={{ color: "#0cc0df" }} />
                    <span className="font-medium">Pessoas</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/rosters/sectors"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                  >
                    <FiSettings style={{ color: "#0cc0df" }} />
                    <span className="font-medium">Setores</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/rosters/calendar"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                  >
                    <FiCalendar style={{ color: "#0cc0df" }} />
                    <span className="font-medium">Calendário</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/rosters/reports"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                  >
                    <FiCalendar style={{ color: "#0cc0df" }} />
                    <span className="font-medium">Relatórios</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin/settings"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                  >
                    <FiSettings style={{ color: "#0cc0df" }} />
                    <span className="font-medium">Configurações</span>
                  </Link>
                </li>
                {user.role === "superAdmin" && (
                  <li>
                    <Link
                      to="/super-admin/tenants"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                    >
                      <FiShield style={{ color: "#0cc0df" }} />
                      <span className="font-medium">Super Admin</span>
                    </Link>
                  </li>
                )}
              </ul>
            ) : (
              <>
                <ul className="flex flex-col divide-y divide-slate-200">
                  <li>
                    <a
                      href={onHome ? "#features" : "/#features"}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: "#0cc0df" }}
                      />
                      <span className="font-medium">Recursos</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={onHome ? "#security" : "/#security"}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: "#0cc0df" }}
                      />
                      <span className="font-medium">Segurança</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={onHome ? "#contact" : "/#contact"}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-3 text-slate-700 hover:bg-slate-50 rounded-lg"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: "#0cc0df" }}
                      />
                      <span className="font-medium">Contato</span>
                    </a>
                  </li>
                </ul>
                <div className="p-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="mt-2 inline-flex w-full items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                    style={{ background: "#5170ff" }}
                  >
                    Entrar
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

const UserMenu = ({ user, onLogout }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => {
      if (!ref.current || ref.current.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 group"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span
          className="w-9 h-9 flex items-center justify-center rounded-full shadow"
          style={{
            background: "#0cc0df",
            color: "#1801ad",
            fontWeight: "bold",
          }}
        >
          {user.name?.[0]?.toUpperCase() || <FiUser />}
        </span>
        <span className="hidden md:block text-sm font-medium text-white max-w-[140px] truncate">
          {user.name}
        </span>
        <svg
          className={`w-4 h-4 text-white transition-transform ${
            open ? "rotate-180" : ""
          }`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-52 rounded-xl shadow-lg border border-slate-200 bg-white overflow-hidden z-50 animate-fade-in">
          <div className="px-4 py-3 border-b bg-gradient-to-r from-sky-50 to-indigo-50">
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Menu
            </p>
            <p className="text-sm font-medium text-slate-800 truncate">
              {user.name}
            </p>
            <p className="text-[10px] text-slate-400 leading-tight">
              {user.email}
            </p>
          </div>
          <div className="border-t mt-2">
            <button
              onClick={() => {
                onLogout();
                setOpen(false);
              }}
              className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              Sair
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Header;
