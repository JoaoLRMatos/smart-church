// (Removido: hooks só podem ser usados dentro do componente AdminPage)
import React, { useState, useEffect, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  YAxis,
} from "recharts";
import { getAllBookings, cancelBooking } from "../../services/apiService";
import AddAttendeeModal from "../../components/AddAttendeeModal/AddAttendeeModal";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import BookingDetailsModal from "../../components/BookingDetailsModal/BookingDetailsModal";
import {
  isToday,
  isFuture,
  parseISO,
  format,
  addDays,
  startOfDay,
  endOfDay,
} from "date-fns";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import {
  FiUsers,
  FiCalendar,
  FiClock,
  FiUser,
  FiFilter,
  FiChevronDown,
  FiRefreshCw,
  FiShare2,
  FiDownload,
  FiLink,
  FiPlus,
} from "react-icons/fi";
import AdminCreateBookingModal from "../../components/AdminCreateBookingModal/AdminCreateBookingModal";

const AdminPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dateFilterActive, setDateFilterActive] = useState(false); // controla se o clique no calendário filtra a lista
  const [includePast, setIncludePast] = useState(false); // novo toggle para incluir agendamentos passados
  const [showFilters, setShowFilters] = useState(false); // controla collapse dos filtros
  // Filtros avançados
  const [filters, setFilters] = useState({
    establishmentName: "",
    cnpj: "",
    guestName: "",
    attendeeEmail: "",
    ticket: "",
  });
  // Toast simples local
  const [toast, setToast] = useState({ type: "success", message: "" });
  // Período selecionado
  const [period, setPeriod] = useState("tomorrow"); // 'today' | 'tomorrow' | '7d' | '30d' | 'all'
  // Dropdown de opções extras (filtro suspenso)
  const [moreOpen, setMoreOpen] = useState(false);
  // Modal de novo agendamento (admin)
  const [createOpen, setCreateOpen] = useState(false);
  const periodOptions = [
    { id: "today", label: "Hoje" },
    { id: "tomorrow", label: "Amanhã" },
    { id: "7d", label: "7 dias" },
    { id: "30d", label: "30 dias" },
    { id: "all", label: "Todos" },
  ];

  // Função para atualizar filtros
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // Filtragem dos bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchEstablishment = filters.establishmentName
        ? (b.establishmentName || "")
            .toLowerCase()
            .includes(filters.establishmentName.toLowerCase())
        : true;
      const matchCnpj = filters.cnpj
        ? (b.cnpj || "").toLowerCase().includes(filters.cnpj.toLowerCase())
        : true;
      const matchGuest = filters.guestName
        ? (b.guestName || "")
            .toLowerCase()
            .includes(filters.guestName.toLowerCase())
        : true;
      const matchEmail = filters.attendeeEmail
        ? (b.attendeeEmail || "")
            .toLowerCase()
            .includes(filters.attendeeEmail.toLowerCase())
        : true;
      const matchTicket = filters.ticket
        ? (b.ticket || "").toLowerCase().includes(filters.ticket.toLowerCase())
        : true;
      return (
        matchEstablishment &&
        matchCnpj &&
        matchGuest &&
        matchEmail &&
        matchTicket
      );
    });
  }, [bookings, filters]);

  // Lista final usada na renderização (aplica ou não os futuros)
  const listBookings = useMemo(() => {
    // Se filtro por data estiver ativo, usa exclusivamente o dia escolhido
    if (dateFilterActive && selectedDate) {
      const y = selectedDate.getFullYear();
      const m = selectedDate.getMonth();
      const d = selectedDate.getDate();
      return filteredBookings.filter((b) => {
        const ev = new Date(b.eventStartTime);
        return (
          ev.getFullYear() === y && ev.getMonth() === m && ev.getDate() === d
        );
      });
    }

    // Sem filtro de data: aplica seleção de período
    let base = filteredBookings;
    const now = new Date();
    const todayStart = startOfDay(now);

    if (period === "today") {
      base = base.filter((b) => isToday(parseISO(b.eventStartTime)));
    } else if (period === "tomorrow") {
      // Apenas os agendamentos de amanhã
      const start = startOfDay(addDays(todayStart, 1));
      const end = endOfDay(addDays(todayStart, 1));
      base = base.filter((b) => {
        const ev = new Date(b.eventStartTime);
        return ev >= start && ev <= end;
      });
    } else if (period === "7d") {
      const end = endOfDay(addDays(todayStart, 7));
      base = base.filter((b) => {
        const ev = new Date(b.eventStartTime);
        return ev >= todayStart && ev <= end;
      });
    } else if (period === "30d") {
      const end = endOfDay(addDays(todayStart, 30));
      base = base.filter((b) => {
        const ev = new Date(b.eventStartTime);
        return ev >= todayStart && ev <= end;
      });
    } else {
      // 'all' mantém comportamento anterior: se includePast=false, mostra apenas futuros/hoje
      base = includePast
        ? base
        : base.filter(
            (b) =>
              isFuture(parseISO(b.eventStartTime)) ||
              isToday(parseISO(b.eventStartTime))
          );
    }

    return base;
  }, [filteredBookings, includePast, dateFilterActive, selectedDate, period]);

  useEffect(() => {
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await getAllBookings({
        ticket: filters.ticket || undefined,
      });
      const validData = data.filter((b) => b.eventStartTime);
      const sortedData = validData.sort(
        (a, b) => new Date(a.eventStartTime) - new Date(b.eventStartTime)
      );
      setBookings(sortedData);
      setToast({ type: "success", message: "Lista atualizada" });
    } catch (err) {
      setError(err.message);
      setToast({ type: "error", message: err.message || "Falha ao carregar" });
    } finally {
      setLoading(false);
    }
  };

  // Modal de confirmação de cancelamento
  const [cancelTargetId, setCancelTargetId] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const openCancelModal = (bookingId) => {
    setCancelTargetId(bookingId);
    setShowCancelModal(true);
  };
  const closeCancelModal = () => {
    setShowCancelModal(false);
    setCancelTargetId(null);
  };
  const confirmCancel = async () => {
    if (!cancelTargetId) return;
    await cancelBooking(cancelTargetId);
    setBookings((currentBookings) =>
      currentBookings.filter((b) => b._id !== cancelTargetId)
    );
    setToast({ type: "success", message: "Agendamento cancelado" });
  };
  // Modal de adicionar participante
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedBookingForAdd, setSelectedBookingForAdd] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsBooking, setDetailsBooking] = useState(null);
  const openAddModal = (bookingId) => {
    setSelectedBookingForAdd(bookingId);
    setIsAddModalOpen(true);
  };
  const closeAddModal = () => {
    setIsAddModalOpen(false);
    setSelectedBookingForAdd(null);
  };

  const openDetails = (booking) => {
    setDetailsBooking(booking);
    setDetailsOpen(true);
  };
  const closeDetails = () => {
    setDetailsOpen(false);
    setDetailsBooking(null);
  };

  // --- Lógica para os Cards de Resumo e Calendário ---
  const stats = useMemo(() => {
    // Considera como "próximos" apenas os agendamentos cujo início é >= agora
    const now = new Date();
    const upcomingBookings = bookings.filter((b) => {
      const start = parseISO(b.eventStartTime);
      return start.getTime() >= now.getTime();
    });
    const todayBookings = upcomingBookings.filter((b) =>
      isToday(parseISO(b.eventStartTime))
    );
    return {
      total: bookings.length,
      upcoming: upcomingBookings.length,
      today: todayBookings.length,
      nextBooking: upcomingBookings[0], // O primeiro da lista ordenada
    };
  }, [bookings]);

  const bookedDays = useMemo(() => {
    // Cria um array de objetos de Data para os dias que têm agendamentos
    return bookings.map((b) => new Date(b.eventStartTime));
  }, [bookings]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    Object.values(filters).forEach((v) => {
      if (v && v.trim() !== "") count++;
    });
    if (includePast) count++; // tratamos como filtro ativo
    return count;
  }, [filters, includePast]);

  // --- Dados para gráfico de últimos 7 dias ---
  const last7DaysData = useMemo(() => {
    // Cria um mapa dia -> quantidade
    const today = new Date();
    const daysWindow = period === "30d" ? 30 : 7; // 30 para 30d, 7 para demais
    const days = [];
    for (let i = daysWindow - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      days.push({ date: d });
    }
    const counts = days.map(({ date }) => {
      const count = bookings.filter((b) => {
        const ev = new Date(b.eventStartTime);
        return (
          ev.getFullYear() === date.getFullYear() &&
          ev.getMonth() === date.getMonth() &&
          ev.getDate() === date.getDate()
        );
      }).length;
      // label curto pt-BR: dd/MM
      const label = new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }).format(date);
      return { label, count };
    });
    return counts;
  }, [bookings, period]);

  // --- Ações rápidas ---
  const handleRefresh = () => fetchBookings();
  // const handleCopyPublicLink = async () => {
  //   try {
  //     // Copia link público genérico da rota /c/:slug se tiver no localStorage (perfil público costuma ter slug)
  //     const publicProfile = localStorage.getItem("publicProfileSlug");
  //     const base = window.location.origin;
  //     const url = publicProfile ? `${base}/c/${publicProfile}` : base;
  //     await navigator.clipboard.writeText(url);
  //     setToast({
  //       type: "success",
  //       message: "Link copiado para a área de transferência",
  //     });
  //   } catch {
  //     setToast({ type: "error", message: "Não foi possível copiar o link" });
  //   }
  // };
  // const exportCsv = () => {
  //   const headers = [
  //     "guestName",
  //     "attendeeEmail",
  //     "eventStartTime",
  //     "establishmentName",
  //     "cnpj",
  //     "ticket",
  //   ];
  //   const rows = listBookings.map((b) =>
  //     headers
  //       .map((h) => {
  //         const val = b[h] ?? "";
  //         const s = String(val).replaceAll('"', '""');
  //         return `"${s}` + `"`;
  //       })
  //       .join(",")
  //   );
  //   const csv = [headers.join(","), ...rows].join("\n");
  //   const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  //   const url = URL.createObjectURL(blob);
  //   const a = document.createElement("a");
  //   a.href = url;
  //   a.download = `agendamentos-${Date.now()}.csv`;
  //   a.click();
  //   URL.revokeObjectURL(url);
  //   setToast({ type: "success", message: "CSV exportado" });
  // };
  // --- Fim da Lógica ---

  if (loading)
    return <p className="text-center p-8">Carregando agendamentos...</p>;
  if (error)
    return <p className="text-center text-red-500 p-8">Erro: {error}</p>;

  return (
    <div className="max-w-7xl mx-auto px-2 md:px-8 py-6 space-y-10">
      {/* Toast */}
      {toast.message && (
        <div
          className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 min-w-[280px] max-w-xs px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 text-white animate-fade-in-up transition-all ${
            toast.type === "success" ? "bg-green-600" : "bg-red-600"
          }`}
          role="alert"
          onAnimationEnd={() => {
            // auto-hide after 3s without setTimeout to avoid leaks
            setTimeout(() => setToast({ ...toast, message: "" }), 3000);
          }}
        >
          <span className="flex-1 font-medium">{toast.message}</span>
          <button
            onClick={() => setToast({ ...toast, message: "" })}
            className="ml-2 p-1 rounded hover:bg-white/20 focus:outline-none"
            aria-label="Fechar alerta"
          >
            ×
          </button>
        </div>
      )}
      {/* Header moderno com gradiente e ícone */}
      <header className="rounded-xl border border-blue-200 bg-gradient-to-r from-white via-blue-50 to-blue-100 shadow-md p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 shadow text-white text-2xl">
            <FiCalendar />
          </span>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-blue-900 tracking-tight">
              Painel Administrativo
            </h1>
            <p className="text-blue-700/80 text-xs md:text-sm mt-1">
              Gerencie seus agendamentos e veja o resumo do dia
            </p>
          </div>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          <Button
            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            onClick={() => setCreateOpen(true)}
            aria-label="Novo agendamento"
            title="Criar novo agendamento"
          >
            <FiPlus /> Novo
          </Button>
          <Button
            variant="outline"
            className="border-blue-300 text-blue-700 bg-white hover:bg-blue-50 hover:text-blue-900 transition flex items-center gap-2"
            onClick={handleRefresh}
            aria-label="Atualizar lista"
            title="Atualizar lista"
          >
            <FiRefreshCw /> Atualizar
          </Button>
          {/* <Button
            variant="outline"
            className="border-blue-300 text-blue-700 bg-white hover:bg-blue-50 hover:text-blue-900 transition flex items-center gap-2"
            onClick={handleCopyPublicLink}
            aria-label="Copiar link público"
            title="Copiar link público"
          >
            <FiLink /> Copiar link
          </Button>
          <Button
            variant="outline"
            className="border-blue-300 text-blue-700 bg-white hover:bg-blue-50 hover:text-blue-900 transition flex items-center gap-2"
            onClick={exportCsv}
            aria-label="Exportar CSV"
            title="Exportar CSV"
          >
            <FiDownload /> Exportar CSV
          </Button> */}
        </div>
      </header>

      {/* Cards de Resumo modernos */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Degradê contínuo nos três cards principais */}
        <Card className="bg-gradient-to-br from-cyan-400/40 to-sky-300/80 shadow-md shadow-cyan-100 border border-cyan-200/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle
              className="flex items-center gap-2"
              style={{ color: "#fff" }}
            >
              <FiUsers style={{ color: "#fff" }} />
              Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" style={{ color: "#fff" }}>
              {stats.total}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-sky-400/60 to-blue-300/60 shadow-md shadow-sky-200 border border-blue-200/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle
              className="flex items-center gap-2"
              style={{ color: "#fff" }}
            >
              <FiCalendar style={{ color: "#fff" }} />
              Próximos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" style={{ color: "#fff" }}>
              {stats.upcoming}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-300/50 to-blue-500/70 shadow-md shadow-blue-200 border border-blue-200/40">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle
              className="flex items-center gap-2"
              style={{ color: "#fff" }}
            >
              <FiClock style={{ color: "#fff" }} />
              Hoje
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" style={{ color: "#fff" }}>
              {stats.today}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-white to-blue-50 shadow-md border border-blue-100/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-blue-700">
              <FiUser />
              Próxima Reunião
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-blue-900">
              {stats.nextBooking
                ? new Date(stats.nextBooking.eventStartTime).toLocaleDateString(
                    "pt-BR",
                    { day: "2-digit", month: "long" }
                  )
                : "Nenhuma"}
            </div>
            <p className="text-xs text-blue-500">
              {stats.nextBooking ? `com ${stats.nextBooking.guestName}` : ""}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico por período */}
      <Card className="shadow-md border border-blue-100/60">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <FiCalendar /> Agendamentos{" "}
              {period === "30d" ? "nos últimos 30 dias" : "nos últimos 7 dias"}
            </CardTitle>
            <div className="hidden md:flex items-center rounded-lg bg-blue-50 p-1 text-xs">
              {[
                { id: "7d", label: "7 dias" },
                { id: "30d", label: "30 dias" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setPeriod(opt.id)}
                  className={`px-2 py-1 rounded-md transition ${
                    period === opt.id
                      ? "bg-white text-blue-800 shadow"
                      : "text-blue-700 hover:text-blue-900"
                  }`}
                  type="button"
                  aria-pressed={period === opt.id}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-2 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={last7DaysData}
              margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
            >
              <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#5170ff" />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12 }}
                stroke="#5170ff"
              />
              <Tooltip
                formatter={(val) => [`${val} agendamento(s)`, "Total"]}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#0cc0df"
                strokeWidth={3}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Layout de Duas Colunas moderno */}
      <div className="grid gap-8 md:grid-cols-3">
        {/* Coluna da Esquerda: Filtros e Lista de Agendamentos */}
        <div className="md:col-span-2 space-y-4">
          {/* Filtros avançados (colapsáveis) */}
          <Card className="shadow-md border border-slate-200/60">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base text-gray-700">
                  <FiFilter className="text-cyan-600" /> Filtros
                  {activeFiltersCount > 0 && (
                    <span className="text-[10px] bg-cyan-100 text-cyan-700 px-2 py-0.5 rounded-full font-medium">
                      {activeFiltersCount}
                    </span>
                  )}
                </CardTitle>
                <button
                  type="button"
                  onClick={() => setShowFilters((v) => !v)}
                  className="flex items-center gap-1 text-xs font-medium text-cyan-700 hover:text-cyan-900 bg-cyan-50 hover:bg-cyan-100 px-3 py-1 rounded-md transition"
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
                  {Object.entries(filters).map(([key, val]) =>
                    val ? (
                      <span
                        key={key}
                        className="px-2 py-0.5 bg-slate-100 rounded-full text-slate-600"
                      >
                        {key}: {val}
                      </span>
                    ) : null
                  )}
                  {includePast && (
                    <span className="px-2 py-0.5 bg-slate-100 rounded-full text-slate-600">
                      inclui passados
                    </span>
                  )}
                </div>
              )}
            </CardHeader>
            {showFilters && (
              <CardContent className="pt-0">
                <form className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="establishmentName"
                      className="text-[11px] font-medium uppercase tracking-wide text-slate-500"
                    >
                      Estabelecimento
                    </label>
                    <input
                      id="establishmentName"
                      type="text"
                      name="establishmentName"
                      value={filters.establishmentName}
                      onChange={handleFilterChange}
                      className="border border-slate-200/70 rounded-md px-3 py-2 text-sm bg-white/70 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="cnpj"
                      className="text-[11px] font-medium uppercase tracking-wide text-slate-500"
                    >
                      CNPJ
                    </label>
                    <input
                      id="cnpj"
                      type="text"
                      name="cnpj"
                      value={filters.cnpj}
                      onChange={handleFilterChange}
                      className="border border-slate-200/70 rounded-md px-3 py-2 text-sm bg-white/70 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="guestName"
                      className="text-[11px] font-medium uppercase tracking-wide text-slate-500"
                    >
                      Convidado
                    </label>
                    <input
                      id="guestName"
                      type="text"
                      name="guestName"
                      value={filters.guestName}
                      onChange={handleFilterChange}
                      className="border border-slate-200/70 rounded-md px-3 py-2 text-sm bg-white/70 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="attendeeEmail"
                      className="text-[11px] font-medium uppercase tracking-wide text-slate-500"
                    >
                      E-mail
                    </label>
                    <input
                      id="attendeeEmail"
                      type="text"
                      name="attendeeEmail"
                      value={filters.attendeeEmail}
                      onChange={handleFilterChange}
                      className="border border-slate-200/70 rounded-md px-3 py-2 text-sm bg-white/70 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="ticket"
                      className="text-[11px] font-medium uppercase tracking-wide text-slate-500"
                    >
                      Ticket
                    </label>
                    <input
                      id="ticket"
                      type="text"
                      name="ticket"
                      value={filters.ticket}
                      onChange={handleFilterChange}
                      className="border border-slate-200/70 rounded-md px-3 py-2 text-sm bg-white/70 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                      Opções
                    </label>
                    <label className="flex items-center gap-2 text-xs md:text-sm select-none border rounded-md px-3 py-2">
                      <input
                        type="checkbox"
                        checked={includePast}
                        onChange={(e) => setIncludePast(e.target.checked)}
                        className="h-4 w-4 accent-cyan-500"
                      />
                      Incluir passados
                    </label>
                  </div>
                </form>
              </CardContent>
            )}
          </Card>
          {/* Lista de Agendamentos */}
          <Card className="shadow-lg border border-slate-200/60">
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FiCalendar />
                  {dateFilterActive && selectedDate
                    ? `Agendamentos em ${format(selectedDate, "dd 'de' MMMM", {
                        locale: undefined,
                      })}`
                    : "Agendamentos"}
                </CardTitle>
                {!dateFilterActive && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setMoreOpen((v) => !v)}
                      className="text-xs px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-2"
                      aria-haspopup="menu"
                      aria-expanded={moreOpen}
                      title="Selecionar período"
                    >
                      {periodOptions.find((p) => p.id === period)?.label ||
                        "Período"}
                      <FiChevronDown
                        className={`transition-transform ${
                          moreOpen ? "rotate-180" : "rotate-0"
                        }`}
                      />
                    </button>
                    {moreOpen && (
                      <div
                        role="menu"
                        className="absolute right-0 z-20 mt-1 w-44 rounded-md border border-slate-200 bg-white shadow-lg py-1"
                      >
                        {periodOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setPeriod(opt.id);
                              setMoreOpen(false);
                            }}
                            className={`block w-full text-left px-3 py-2 text-sm ${
                              period === opt.id
                                ? "text-slate-900 bg-slate-50"
                                : "text-slate-600 hover:bg-slate-50"
                            }`}
                            aria-pressed={period === opt.id}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-gray-200">
                {listBookings.length > 0 ? (
                  listBookings.map((booking) => (
                    <li
                      key={booking._id}
                      className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0cc0df] to-sky-400 flex items-center justify-center text-white text-xl font-bold shadow-md">
                          {booking.guestName?.[0]?.toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className="font-semibold text-lg text-gray-800">
                            {booking.guestName}
                          </p>
                          <p className="text-sm text-gray-600">
                            {booking.attendeeEmail}
                          </p>
                          <p className="text-xs text-gray-400 mt-1 font-medium">
                            {new Date(booking.eventStartTime).toLocaleString(
                              "pt-BR",
                              { dateStyle: "full", timeStyle: "short" }
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openDetails(booking)}
                          className="text-xs px-2 py-1 rounded-md text-slate-600 border border-transparent hover:border-slate-200 hover:bg-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-300"
                          aria-label="Ver detalhes do agendamento"
                        >
                          Detalhes
                        </button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-blue-300 text-blue-700 bg-white hover:bg-blue-50"
                          onClick={() => openAddModal(booking._id)}
                        >
                          Adicionar usuário
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="transition bg-gradient-to-br from-blue-300 to-blue-400 group-hover:scale-105"
                          onClick={() => openCancelModal(booking._id)}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </li>
                  ))
                ) : (
                  <p className="p-4 text-center text-gray-500">
                    {dateFilterActive
                      ? "Nenhum agendamento nessa data."
                      : includePast
                      ? "Nenhum agendamento encontrado."
                      : "Nenhum agendamento futuro encontrado."}
                  </p>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Coluna da Direita: Calendário com filtro de data */}
        <div className="md:col-span-1 space-y-3">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(day) => {
              if (!day) {
                setDateFilterActive(false);
                return;
              }
              setSelectedDate(day);
              setDateFilterActive(true);
            }}
            className="bg-white/80"
            modifiers={{ booked: bookedDays }}
            modifiersClassNames={{
              booked: "bg-cyan-100 text-cyan-600 rounded-md font-bold",
            }}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500">
              {dateFilterActive
                ? `${listBookings.length} agendamento(s) no dia selecionado`
                : "Clique em um dia para filtrar"}
            </span>
            {dateFilterActive && (
              <button
                type="button"
                onClick={() => setDateFilterActive(false)}
                className="text-xs px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
              >
                Limpar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Adicionar participante */}
      <AddAttendeeModal
        isOpen={isAddModalOpen}
        closeModal={closeAddModal}
        bookingId={selectedBookingForAdd}
        onAdded={() => {
          /* no-op: we don't need to refresh list because attendees aren't displayed here */
        }}
      />

      {/* Modal: Confirmar cancelamento */}
      <ConfirmModal
        isOpen={showCancelModal}
        onClose={closeCancelModal}
        onConfirm={confirmCancel}
        title="Cancelar agendamento"
        description="Você tem certeza que deseja cancelar este agendamento? Esta ação não pode ser desfeita."
        confirmText="Cancelar agendamento"
        cancelText="Voltar"
      />

      {/* Modal: Detalhes do agendamento */}
      <BookingDetailsModal
        isOpen={detailsOpen}
        onClose={closeDetails}
        booking={detailsBooking}
      />

      {/* Modal: Criar novo agendamento (Admin) */}
      <AdminCreateBookingModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setToast({ type: "success", message: "Agendamento criado" });
          fetchBookings();
        }}
      />
    </div>
  );
};

export default AdminPage;

// Modal montado no final para evitar issues de z-index
// Renderização do modal fora da lista para manter a árvore limpa
