import React, { useEffect, useState, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  FiCalendar,
  FiFilter,
  FiUsers,
  FiLayers,
  FiTrendingUp,
  FiChevronDown,
} from "react-icons/fi";
import {
  managerListAggregatedBookings,
  managerListAssignableTenants,
} from "../../services/apiService";
import { isToday, isFuture, parseISO } from "date-fns";

const ManagerDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    ticket: "",
    from: "",
    to: "",
    tenant: "all",
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadData();
    loadTenants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await managerListAggregatedBookings({
        search: filters.search || undefined,
        ticket: filters.ticket || undefined,
        from: filters.from || undefined,
        to: filters.to || undefined,
      });
      setBookings(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const loadTenants = async () => {
    await managerListAssignableTenants().catch(() => {});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (filters.tenant !== "all" && b.tenantId?._id !== filters.tenant) {
        return false;
      }
      return true;
    });
  }, [bookings, filters]);

  const stats = useMemo(() => {
    const future = filtered.filter(
      (b) =>
        isFuture(parseISO(b.eventStartTime)) ||
        isToday(parseISO(b.eventStartTime))
    );
    const tenantIds = new Set(
      filtered.map((b) => b.tenantId?._id).filter(Boolean)
    );
    const tenants = tenantIds.size;
    const avgPerTenant = tenants > 0 ? filtered.length / tenants : 0;
    return {
      total: filtered.length,
      future: future.length,
      tenants,
      avgPerTenant,
    };
  }, [filtered]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.ticket) count++;
    if (filters.from) count++;
    if (filters.to) count++;
    if (filters.tenant && filters.tenant !== "all") count++;
    return count;
  }, [filters]);

  return (
    <div className="max-w-7xl mx-auto px-2 md:px-8 py-6 space-y-8">
      {/* Header estilizado */}
      <header className="rounded-xl border border-emerald-200 bg-gradient-to-r from-white via-emerald-50 to-emerald-100 shadow-md p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 shadow text-white text-2xl">
            <FiLayers />
          </span>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-emerald-900 tracking-tight">
              Painel Gestor
            </h1>
            <p className="text-emerald-700/80 text-xs md:text-sm mt-1">
              Visão consolidada dos agendamentos das unidades sob sua gestão
            </p>
          </div>
        </div>
      </header>

      {/* Cards de Resumo */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-emerald-300/50 to-teal-400/70 shadow-md shadow-emerald-100 border border-emerald-200/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-white">
              <FiUsers /> Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-teal-300/60 to-emerald-400/60 shadow-md shadow-teal-200 border border-teal-200/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-white">
              <FiCalendar /> Futuros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.future}</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-400/50 to-emerald-600/70 shadow-md shadow-emerald-200 border border-emerald-200/40">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-white">
              <FiLayers /> Unidades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.tenants}</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-white to-emerald-50 shadow-md border border-emerald-100/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-emerald-700">
              <FiTrendingUp /> Média / Unidade
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-emerald-900">
              {stats.avgPerTenant.toFixed(1)}
            </div>
            <p className="text-xs text-emerald-600">
              Agendamentos em média por unidade
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros (colapsáveis) */}
      <Card className="shadow-md border border-emerald-200/60">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-sm md:text-base text-emerald-800">
              <FiFilter className="text-emerald-600" /> Filtros
              {activeFiltersCount > 0 && (
                <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                  {activeFiltersCount}
                </span>
              )}
            </CardTitle>
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-3 py-1 rounded-md transition"
            >
              {showFilters ? "Recolher" : "Expandir"}
              <FiChevronDown
                className={`transition-transform duration-300 ${
                  showFilters ? "rotate-180" : "rotate-0"
                }`}
              />
            </button>
          </div>
          {!showFilters && activeFiltersCount > 0 && (
            <div className="mt-2 text-[11px] text-slate-500 flex flex-wrap gap-2">
              {filters.search && (
                <span className="px-2 py-0.5 bg-slate-100 rounded-full">busca: {filters.search}</span>
              )}
              {filters.ticket && (
                <span className="px-2 py-0.5 bg-slate-100 rounded-full">ticket: {filters.ticket}</span>
              )}
              {filters.from && (
                <span className="px-2 py-0.5 bg-slate-100 rounded-full">de: {filters.from}</span>
              )}
              {filters.to && (
                <span className="px-2 py-0.5 bg-slate-100 rounded-full">até: {filters.to}</span>
              )}
              {filters.tenant !== "all" && (
                <span className="px-2 py-0.5 bg-slate-100 rounded-full">tenant</span>
              )}
            </div>
          )}
        </CardHeader>
        {showFilters && (
          <CardContent className="pt-0 space-y-4">
            <form className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  Buscar
                </label>
                <input
                  name="search"
                  value={filters.search}
                  onChange={handleChange}
                  placeholder="Nome, email..."
                  className="border border-emerald-200/70 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 rounded px-2 py-1 text-sm transition bg-white"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  Ticket
                </label>
                <input
                  name="ticket"
                  value={filters.ticket}
                  onChange={handleChange}
                  placeholder="Ticket"
                  className="border border-emerald-200/70 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 rounded px-2 py-1 text-sm transition bg-white"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  De
                </label>
                <input
                  type="date"
                  name="from"
                  value={filters.from}
                  onChange={handleChange}
                  className="border border-emerald-200/70 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 rounded px-2 py-1 text-sm transition bg-white"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  Até
                </label>
                <input
                  type="date"
                  name="to"
                  value={filters.to}
                  onChange={handleChange}
                  className="border border-emerald-200/70 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 rounded px-2 py-1 text-sm transition bg-white"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  Unidade
                </label>
                <select
                  name="tenant"
                  value={filters.tenant}
                  onChange={handleChange}
                  className="border border-emerald-200/70 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 rounded px-2 py-1 text-sm transition bg-white"
                >
                  <option value="all">Todas</option>
                  {bookings
                    .map((b) => b.tenantId)
                    .filter(Boolean)
                    .reduce((acc, t) => {
                      if (!acc.find((x) => x._id === t._id)) acc.push(t);
                      return acc;
                    }, [])
                    .map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.companyName}
                      </option>
                    ))}
                </select>
              </div>
            </form>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadData}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded text-xs font-medium shadow-sm transition"
              >
                Aplicar
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilters({
                    search: "",
                    ticket: "",
                    from: "",
                    to: "",
                    tenant: "all",
                  });
                  loadData();
                }}
                className="bg-white border border-emerald-200 hover:border-emerald-300 text-emerald-700 hover:text-emerald-800 px-4 py-1.5 rounded text-xs font-medium transition"
              >
                Limpar
              </button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Tabela de resultados */}
      <Card className="shadow-md border border-slate-200/60">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base text-gray-700">
              <FiLayers className="text-emerald-600" /> Agendamentos
            </CardTitle>
            <div className="text-xs text-slate-500 font-medium">
              {filtered.length} resultado{filtered.length !== 1 && "s"}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {loading && <p className="text-sm">Carregando...</p>}
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="bg-slate-100 text-left">
                  <th className="p-2">Data/Hora</th>
                  <th className="p-2">Tenant</th>
                  <th className="p-2">Convidado</th>
                  <th className="p-2">Email</th>
                  <th className="p-2">Ticket</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b._id} className="border-t hover:bg-slate-50 transition-colors">
                    <td className="p-2 whitespace-nowrap">
                      {new Date(b.eventStartTime).toLocaleString("pt-BR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="p-2">{b.tenantId?.companyName}</td>
                    <td className="p-2">{b.guestName}</td>
                    <td className="p-2">{b.attendeeEmail}</td>
                    <td className="p-2">{b.ticket || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && filtered.length === 0 && (
              <p className="text-center py-6 text-sm text-gray-500">
                Nenhum agendamento encontrado.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManagerDashboard;
