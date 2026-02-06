import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useAuth } from "../../../context/AuthContext";
import {
  waListClients,
  waDisconnectClient,
  waCleanupInactive,
} from "../../../services/apiService";
import {
  FiRefreshCw,
  FiXCircle,
  FiZap,
  FiClock,
  FiSearch,
} from "react-icons/fi";
import WhatsappConnectModal from "../../../components/Whatsapp/WhatsappConnectModal.jsx";
import StatusBadge from "../../AdminPage/AdminSettingsPage/components/StatusBadge.jsx";

// Helpers ------------------------------------------------------------
const fmtDateTime = (ts) => {
  if (!ts) return "-";
  return new Date(ts).toLocaleString();
};
const relativeAge = (ts) => {
  if (!ts) return "-";
  const diffMs = Date.now() - ts;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "agora";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
};
// Mantemos StatusBadge compartilhado; função statusColor não é mais necessária para o chip principal.

export default function WhatsappAdminPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [idleMinutes, setIdleMinutes] = useState(30);
  const [filter, setFilter] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshSeconds, setRefreshSeconds] = useState(20);
  const [actionMsg, setActionMsg] = useState(null);
  const [modalClient, setModalClient] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await waListClients();
      setClients(data.clients || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Auto refresh
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(load, refreshSeconds * 1000);
    return () => clearInterval(id);
  }, [autoRefresh, refreshSeconds, load]);

  useEffect(() => {
    if (!actionMsg) return;
    const id = setTimeout(() => setActionMsg(null), 3500);
    return () => clearTimeout(id);
  }, [actionMsg]);

  const isSuperAdmin = user && user.role === "superAdmin";

  const handleDisconnect = async (id, forgetAuth) => {
    if (
      !window.confirm(`Desconectar ${id}${forgetAuth ? " e apagar auth" : ""}?`)
    )
      return;
    try {
      await waDisconnectClient(id, forgetAuth);
      setActionMsg(
        forgetAuth
          ? `Reset forçado enviado para ${id}`
          : `Desconexão solicitada para ${id}`
      );
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleCleanup = async () => {
    try {
      await waCleanupInactive(idleMinutes * 60 * 1000);
      setActionMsg("Limpeza executada");
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  // Derived data ----------------------------------------------------
  const filteredClients = useMemo(
    () =>
      clients.filter((c) =>
        c.clientId.toLowerCase().includes(filter.toLowerCase())
      ),
    [clients, filter]
  );
  const now = Date.now();
  const idleMs = idleMinutes * 60 * 1000;
  const metrics = useMemo(() => {
    const total = clients.length;
    let connected = 0;
    let needQr = 0;
    let idle = 0;
    clients.forEach((c) => {
      if (c.status === "connected") connected++;
      if (c.status === "qr" || (c.hasQr && c.status !== "connected")) needQr++;
      if (c.lastActivity && now - c.lastActivity > idleMs) idle++;
    });
    return { total, connected, needQr, idle };
  }, [clients, now, idleMs]);

  if (!isSuperAdmin) {
    return (
      <div className="p-4 text-red-600">Acesso restrito ao super-admin.</div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center gap-3 justify-between">
        <h1 className="text-2xl font-semibold text-[#1801ad] flex items-center gap-2">
          Integração WhatsApp
          <button
            onClick={load}
            className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md border border-indigo-300 text-indigo-700 hover:bg-indigo-50"
            title="Atualizar agora"
          >
            <FiRefreshCw /> Atualizar
          </button>
        </h1>
        <div className="flex gap-2">
          <button
            onClick={handleCleanup}
            className="inline-flex items-center gap-1 bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-medium shadow hover:bg-indigo-500"
          >
            <FiZap /> Limpar Inativos
          </button>
          <button
            onClick={load}
            className="inline-flex items-center gap-1 bg-slate-600 text-white px-3 py-2 rounded-lg text-xs font-medium shadow hover:bg-slate-500"
          >
            <FiRefreshCw /> Recarregar
          </button>
        </div>
      </header>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total"
          value={metrics.total}
          color="from-sky-400 to-sky-600"
        />
        <MetricCard
          label="Conectados"
          value={metrics.connected}
          color="from-emerald-400 to-emerald-600"
        />
        <MetricCard
          label="Precisa QR"
          value={metrics.needQr}
          color="from-indigo-400 to-indigo-600"
        />
        <MetricCard
          label="Inativos"
          value={metrics.idle}
          color="from-amber-400 to-amber-600"
        />
      </div>

      {/* Filtros / Opções */}
      <div
        className="bg-white/90 p-5 rounded-2xl shadow border flex flex-col lg:flex-row gap-6"
        style={{ borderColor: "#5170ff" }}
      >
        <div className="flex-1 min-w-[240px]">
          <label className="block text-xs font-medium mb-1 text-slate-600">
            Filtrar ClientId
          </label>
          <div className="relative">
            <FiSearch className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Ex: empresa-1"
              className="w-full pl-8 pr-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1 text-slate-600">
            Inatividade (min)
          </label>
          <input
            type="number"
            min={1}
            value={idleMinutes}
            onChange={(e) => setIdleMinutes(Number(e.target.value) || 1)}
            className="w-28 px-2 py-2 rounded-lg border bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1 text-slate-600">
            Auto Refresh
          </label>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="h-4 w-4"
            />
            <select
              disabled={!autoRefresh}
              value={refreshSeconds}
              onChange={(e) => setRefreshSeconds(Number(e.target.value))}
              className="px-2 py-2 rounded-lg border bg-white disabled:opacity-50"
            >
              {[10, 20, 30, 60].map((s) => (
                <option key={s} value={s}>
                  {s}s
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="text-xs text-slate-500 flex-1">
          <p>
            Lista de clientes WhatsApp instanciados. Use o filtro ou abra o
            modal para reconectar.
          </p>
          <p className="mt-1">
            Idle considera ausência de atividade &gt; tempo definido.
          </p>
        </div>
      </div>

      {actionMsg && (
        <div className="text-sm rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-700 px-4 py-2 shadow-sm">
          {actionMsg}
        </div>
      )}
      {error && (
        <div className="text-sm rounded-xl border border-red-300 bg-red-50 text-red-700 px-4 py-2 shadow-sm">
          {error}
        </div>
      )}

      {/* Lista */}
      <div className="space-y-3">
        {loading && (
          <div className="text-indigo-600 text-sm flex items-center gap-2">
            <FiRefreshCw className="animate-spin" /> Carregando...
          </div>
        )}
        {!loading && filteredClients.length === 0 && (
          <div className="text-center text-sm text-slate-500 py-10 border rounded-2xl bg-white/60">
            Nenhum cliente.
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredClients.map((c) => {
            const isIdle = c.lastActivity && now - c.lastActivity > idleMs;
            return (
              <div
                key={c.clientId}
                className="bg-white/90 border rounded-2xl p-4 flex flex-col gap-3 shadow-sm hover:shadow-md transition"
                style={{ borderColor: "#dbe6ff" }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-mono text-xs font-semibold text-slate-700 break-all">
                      {c.clientId}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Última: {fmtDateTime(c.lastActivity)}
                    </span>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-600 flex-wrap">
                  <div className="flex items-center gap-1">
                    <span className="font-medium">QR:</span>
                    {c.hasQr ? (
                      <span className="text-indigo-600 font-medium">
                        Disponível
                      </span>
                    ) : (
                      <span className="text-slate-400">Não</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-medium">Idade:</span>
                    <span>{relativeAge(c.lastActivity)}</span>
                  </div>
                  {isIdle && (
                    <span className="flex items-center gap-1 text-amber-600 font-medium">
                      <FiClock /> Inativo
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                  {c.status !== "connected" && c.status !== "open" && (
                    <button
                      onClick={() => setModalClient(c.clientId)}
                      className="px-3 py-1.5 text-xs rounded-lg bg-indigo-600/90 hover:bg-indigo-600 text-white shadow"
                    >
                      Conectar
                    </button>
                  )}
                  <button
                    onClick={() => handleDisconnect(c.clientId, false)}
                    className="px-3 py-1.5 text-xs rounded-lg bg-yellow-500/90 hover:bg-yellow-500 text-white shadow"
                  >
                    Desconectar
                  </button>
                  <button
                    onClick={() => handleDisconnect(c.clientId, true)}
                    className="px-3 py-1.5 text-xs rounded-lg bg-red-600/90 hover:bg-red-600 text-white shadow inline-flex items-center gap-1"
                  >
                    <FiXCircle /> Reset
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {modalClient && (
        <WhatsappConnectModal
          clientId={modalClient}
          onClose={() => {
            setModalClient(null);
            load();
          }}
        />
      )}
    </div>
  );
}

// Small presentational components -----------------------------------
function MetricCard({ label, value, color }) {
  return (
    <div
      className={`rounded-md p-4 bg-gradient-to-br ${color} text-white shadow flex flex-col gap-1`}
    >
      <span className="text-xs uppercase tracking-wide opacity-90 font-medium">
        {label}
      </span>
      <span className="text-2xl font-bold leading-none">{value}</span>
    </div>
  );
}
function Th({ children }) {
  return (
    <th className="text-left px-3 py-2 text-xs font-semibold uppercase tracking-wide">
      {children}
    </th>
  );
}
function Td({ children, className = "", ...rest }) {
  return (
    <td className={`px-3 py-2 align-top ${className}`} {...rest}>
      {children}
    </td>
  );
}
