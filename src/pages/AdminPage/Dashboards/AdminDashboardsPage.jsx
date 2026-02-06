import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  getAllBookings,
  getMyTenantSettings,
} from "../../../services/apiService";

const tabs = [
  { id: "consultants", label: "Por consultor" },
  // Futuro: { id: "geral", label: "Visão geral" }, etc.
];

export default function AdminDashboardsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(() => {
    const p = new URLSearchParams(location.search);
    return p.get("tab") || "consultants";
  });

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    p.set("tab", activeTab);
    navigate(
      { pathname: location.pathname, search: p.toString() },
      { replace: true }
    );
  }, [activeTab, location.pathname, location.search, navigate]);

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-blue-900">
          Dashboards
        </h1>
        <nav className="flex gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all shadow-sm ${
                activeTab === t.id
                  ? "bg-[#5170ff] text-white border-[#5170ff]"
                  : "bg-white text-[#1801ad] border-blue-200 hover:border-[#5170ff]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>
      {activeTab === "consultants" && <ByConsultantTab />}
    </div>
  );
}

function formatISODate(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function ByConsultantTab() {
  // Alcance do relatório: "all" (geral), "future", "past", "custom"
  const [rangePreset, setRangePreset] = useState("all");
  const [from, setFrom] = useState(() => {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    return formatISODate(t);
  });
  const [to, setTo] = useState(() => {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    return formatISODate(t);
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [splitByTime, setSplitByTime] = useState(true); // barras empilhadas passado x futuro

  useEffect(() => {
    // Carrega contatos salvos para mapear nome/email
    (async () => {
      try {
        const s = await getMyTenantSettings();
        setContacts(Array.isArray(s.savedAttendees) ? s.savedAttendees : []);
      } catch {
        // ignore
      }
    })();
  }, []);

  const reload = async () => {
    try {
      setLoading(true);
      setError(null);
      const useCustom = rangePreset === "custom";
      const qs = useCustom
        ? {
            from: new Date(`${from}T00:00:00`).toISOString(),
            to: new Date(`${to}T23:59:59`).toISOString(),
          }
        : {};
      const data = await getAllBookings(qs);
      setBookings(data || []);
    } catch (e) {
      setError(e.message || "Falha ao carregar dados");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Ajusta datas apenas se "custom" não estiver selecionado
    const now = new Date();
    if (rangePreset === "hoje") {
      setFrom(formatISODate(now));
      setTo(formatISODate(now));
    } else if (rangePreset === "tomorrow") {
      const t = new Date(now);
      t.setDate(t.getDate() + 1);
      setFrom(formatISODate(t));
      setTo(formatISODate(t));
    } else if (rangePreset === "7d") {
      const a = startOfDay(now);
      const b = endOfDay(new Date(now));
      b.setDate(b.getDate() + 6);
      setFrom(formatISODate(a));
      setTo(formatISODate(b));
    }
  }, [rangePreset]);

  useEffect(() => {
    // Recarrega quando mudar o preset (para 'all', 'future', 'past' não usamos from/to)
    if (rangePreset !== "custom") {
      reload();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangePreset]);

  useEffect(() => {
    if (rangePreset === "custom") {
      reload();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to]);

  const counts = useMemo(() => {
    const map = new Map();
    const savedIndex = new Map(
      contacts.map((c) => [String(c.email).toLowerCase(), c])
    );
    const now = new Date();
    const selected = bookings.filter((b) => {
      if (rangePreset === "future") return new Date(b.eventStartTime) >= now;
      if (rangePreset === "past") return new Date(b.eventStartTime) < now;
      if (rangePreset === "custom") {
        const ev = new Date(b.eventStartTime);
        const f = new Date(`${from}T00:00:00`);
        const t = new Date(`${to}T23:59:59`);
        return ev >= f && ev <= t;
      }
      return true; // all
    });
    for (const b of selected) {
      const list = Array.isArray(b.additionalAttendees)
        ? b.additionalAttendees
        : [];
      for (const a of list) {
        const email = (a?.email || "").toLowerCase();
        if (!email) continue;
        // Apenas contar se for um consultor pré-cadastrado nos contatos
        if (!savedIndex.has(email)) continue;
        const key = email;
        const entry = map.get(key) || {
          email,
          name: savedIndex.get(email)?.name || a?.name || "-",
          total: 0,
          future: 0,
          past: 0,
        };
        entry.total += 1;
        if (new Date(b.eventStartTime) >= now) entry.future += 1;
        else entry.past += 1;
        map.set(key, entry);
      }
    }
    return Array.from(map.values()).sort((x, y) => y.total - x.total);
  }, [bookings, contacts, rangePreset, from, to]);

  const total = counts.reduce((acc, x) => acc + x.total, 0);
  const totalFuture = counts.reduce((acc, x) => acc + x.future, 0);
  const totalPast = counts.reduce((acc, x) => acc + x.past, 0);
  const uniqueConsultants = counts.length;

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="bg-gradient-to-br from-sky-400/60 to-blue-300/60 shadow-md shadow-sky-200 border border-blue-200/50 rounded-xl p-4">
          <div className="text-sm text-white/90">Agendamentos (filtro)</div>
          <div className="text-3xl font-bold text-white">{total}</div>
        </div>
        <div className="bg-gradient-to-br from-cyan-400/40 to-sky-300/80 shadow-md shadow-cyan-100 border border-cyan-200/60 rounded-xl p-4">
          <div className="text-sm text-white/90">Futuros</div>
          <div className="text-3xl font-bold text-white">{totalFuture}</div>
        </div>
        <div className="bg-gradient-to-br from-blue-300/50 to-blue-500/70 shadow-md shadow-blue-200 border border-blue-200/40 rounded-xl p-4">
          <div className="text-sm text-white/90">Passados</div>
          <div className="text-3xl font-bold text-white">{totalPast}</div>
        </div>
        <div className="bg-gradient-to-br from-white to-blue-50 shadow-md border border-blue-100/60 rounded-xl p-4">
          <div className="text-sm text-blue-700">Consultores (únicos)</div>
          <div className="text-3xl font-bold text-blue-900">
            {uniqueConsultants}
          </div>
        </div>
      </div>

      <div className="p-4 bg-white border rounded-xl shadow-sm mt-4">
        <h2 className="text-xl font-semibold text-blue-900 mb-3">
          Agendamentos por consultor
        </h2>
        <div className="flex flex-col md:flex-row md:items-end gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-600">Alcance:</label>
            <select
              value={rangePreset}
              onChange={(e) => setRangePreset(e.target.value)}
              className="border rounded px-3 py-2 text-sm"
            >
              <option value="all">Todos</option>
              <option value="future">Somente futuros</option>
              <option value="past">Somente passados</option>
              <option value="tomorrow">Amanhã</option>
              <option value="hoje">Hoje</option>
              <option value="7d">Próximos 7 dias</option>
              <option value="custom">Personalizado</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-600">De</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              disabled={rangePreset !== "custom"}
              className="border rounded px-3 py-2 text-sm"
            />
            <label className="text-sm text-slate-600">Até</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              disabled={rangePreset !== "custom"}
              className="border rounded px-3 py-2 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              className="accent-blue-600"
              checked={splitByTime}
              onChange={(e) => setSplitByTime(e.target.checked)}
            />
            Separar passado e futuro
          </label>
          <div className="flex-1" />
          <button
            onClick={reload}
            disabled={loading}
            className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm disabled:opacity-60"
          >
            {loading ? "Carregando..." : "Atualizar"}
          </button>
        </div>
      </div>

      <div className="p-4 bg-white border rounded-xl shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-blue-900">Resumo</h3>
          <span className="text-sm text-slate-500">
            Total no período: {total}
          </span>
        </div>
        {error && (
          <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2 mb-3">
            {error}
          </div>
        )}
        {counts.length === 0 ? (
          <p className="text-sm text-slate-500">
            {bookings.some((b) => (b.additionalAttendees || []).length > 0)
              ? "Nenhum consultor pré-cadastrado encontrado nos agendamentos filtrados."
              : "Nenhum agendamento no período."}
          </p>
        ) : (
          <div className="space-y-4">
            {/* gráfico simples de barras empilhadas (passado x futuro) */}
            <div className="space-y-2">
              {counts.map((c) => {
                const pctTotal = total
                  ? Math.round((c.total / total) * 100)
                  : 0;
                const pctPast = total ? Math.round((c.past / total) * 100) : 0;
                const pctFuture = total
                  ? Math.round((c.future / total) * 100)
                  : 0;
                return (
                  <div key={c.email}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-blue-900 font-medium">
                        {c.name || c.email}
                      </span>
                      {splitByTime ? (
                        <span className="text-slate-600">
                          {c.future} futuro(s) • {c.past} passado(s) • total{" "}
                          {c.total}
                        </span>
                      ) : (
                        <span className="text-slate-600">
                          {c.total} ({pctTotal}%)
                        </span>
                      )}
                    </div>
                    <div className="h-2 bg-slate-100 rounded">
                      {splitByTime ? (
                        <div className="flex h-2 w-full">
                          <div
                            className="h-2 bg-blue-500"
                            style={{ width: `${pctFuture}%` }}
                            title={`Futuros ${c.future}`}
                          />
                          <div
                            className="h-2 bg-cyan-400"
                            style={{ width: `${pctPast}%` }}
                            title={`Passados ${c.past}`}
                          />
                        </div>
                      ) : (
                        <div
                          className="h-2 bg-blue-500 rounded"
                          style={{ width: `${pctTotal}%` }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* tabela detalhada */}
            <div className="overflow-auto border rounded">
              <table className="min-w-full text-sm">
                <thead className="bg-blue-50 text-blue-900">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">
                      Consultor
                    </th>
                    <th className="text-left px-3 py-2 font-medium">Email</th>
                    {splitByTime && (
                      <th className="text-left px-3 py-2 font-medium">
                        Futuros
                      </th>
                    )}
                    {splitByTime && (
                      <th className="text-left px-3 py-2 font-medium">
                        Passados
                      </th>
                    )}
                    <th className="text-left px-3 py-2 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {counts.map((c) => (
                    <tr key={c.email} className="border-t">
                      <td className="px-3 py-2">{c.name || "-"}</td>
                      <td className="px-3 py-2">{c.email}</td>
                      {splitByTime && <td className="px-3 py-2">{c.future}</td>}
                      {splitByTime && <td className="px-3 py-2">{c.past}</td>}
                      <td className="px-3 py-2">{c.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
