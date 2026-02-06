import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CalendarIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function PublicRosterCalendar() {
  const { tenantSlug } = useParams();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [rosters, setRosters] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [selectedSectors, setSelectedSectors] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [filterEmail, setFilterEmail] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);
  const [tenantInfo, setTenantInfo] = useState(null);

  // Carrega informações do tenant
  useEffect(() => {
    const loadTenant = async () => {
      try {
        const { data } = await axios.get(
          `${API_BASE_URL}/api/public/${tenantSlug}`,
        );
        setTenantInfo(data);
      } catch (error) {
        console.error("Erro ao carregar tenant:", error);
      }
    };
    loadTenant();
  }, [tenantSlug]);

  // Carrega escalas
  useEffect(() => {
    loadRosters();
  }, [currentDate, filterEmail]);

  const loadRosters = async () => {
    setLoading(true);
    try {
      const start = startOfMonth(currentDate);
      const end = endOfMonth(currentDate);

      const params = {
        startDate: format(start, "yyyy-MM-dd"),
        endDate: format(end, "yyyy-MM-dd"),
      };

      if (filterEmail) {
        params.email = filterEmail;
      }

      const { data } = await axios.get(
        `${API_BASE_URL}/api/public/${tenantSlug}/rosters/calendar`,
        { params },
      );

      setRosters(data.rosters || []);

      // Extrai setores únicos das escalas
      const uniqueSectors = new Map();
      (data.rosters || []).forEach((roster) => {
        if (roster.sectorId && !uniqueSectors.has(roster.sectorId)) {
          uniqueSectors.set(roster.sectorId, {
            id: roster.sectorId,
            name: roster.sectorName,
            color: roster.sectorColor || "#3B82F6",
          });
        }
      });

      const sectorsArray = Array.from(uniqueSectors.values());
      setSectors(sectorsArray);

      // Seleciona todos os setores por padrão na primeira carga
      if (selectedSectors.size === 0 && sectorsArray.length > 0) {
        setSelectedSectors(new Set(sectorsArray.map((s) => s.id)));
      }
    } catch (error) {
      console.error("Erro ao carregar escalas:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSector = (sectorId) => {
    const newSelected = new Set(selectedSectors);
    if (newSelected.has(sectorId)) {
      newSelected.delete(sectorId);
    } else {
      newSelected.add(sectorId);
    }
    setSelectedSectors(newSelected);
  };

  const toggleAllSectors = () => {
    if (selectedSectors.size === sectors.length) {
      setSelectedSectors(new Set());
    } else {
      setSelectedSectors(new Set(sectors.map((s) => s.id)));
    }
  };

  const handleFilterByEmail = () => {
    setFilterEmail(email.trim());
  };

  const handleClearFilter = () => {
    setEmail("");
    setFilterEmail("");
  };

  const goToPreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getRostersForDate = (date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return rosters.filter((roster) => {
      const rosterDateStr = roster.date.substring(0, 10);
      const matchesDate = rosterDateStr === dateStr;
      const matchesSector =
        selectedSectors.size === 0 || selectedSectors.has(roster.sectorId);
      return matchesDate && matchesSector;
    });
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { locale: ptBR });
  const calendarEnd = endOfWeek(monthEnd, { locale: ptBR });

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Título discreto */}
        {tenantInfo && (
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {tenantInfo.publicProfile?.displayName || tenantInfo.name}
            </h1>
            <p className="text-gray-600">Calendário de Escalas</p>
          </div>
        )}

        <div className="flex gap-6">
          {/* Sidebar de Filtros por Setor */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm p-4 sticky top-4">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center justify-between">
                <span>Setores</span>
                <button
                  onClick={toggleAllSectors}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  {selectedSectors.size === sectors.length
                    ? "Desmarcar todos"
                    : "Marcar todos"}
                </button>
              </h3>

              {sectors.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  Nenhum setor encontrado
                </p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {sectors.map((sector) => (
                    <label
                      key={sector.id}
                      className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer transition"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSectors.has(sector.id)}
                        onChange={() => toggleSector(sector.id)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        style={{
                          accentColor: sector.color,
                        }}
                      />
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: sector.color }}
                        />
                        <span className="text-sm text-gray-700 truncate">
                          {sector.name}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {selectedSectors.size > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    {selectedSectors.size} de {sectors.length} selecionado
                    {selectedSectors.size !== 1 ? "s" : ""}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Conteúdo Principal */}
          <div className="flex-1 min-w-0">
            {/* Filter Section */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filtrar por e-mail
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleFilterByEmail()
                    }
                    placeholder="seu@email.com"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="flex gap-2 items-end">
                  <button
                    onClick={handleFilterByEmail}
                    disabled={!email.trim()}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Ver Minhas Escalas
                  </button>
                  {filterEmail && (
                    <button
                      onClick={handleClearFilter}
                      className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                    >
                      Ver Todas
                    </button>
                  )}
                </div>
              </div>
              {filterEmail && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    📧 Mostrando escalas para: <strong>{filterEmail}</strong>
                  </p>
                </div>
              )}
            </div>

            {/* Calendar Controls */}
            <div className="bg-white rounded-lg shadow-sm mb-6 p-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={goToPreviousMonth}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <ChevronLeftIcon className="w-6 h-6 text-gray-600" />
                </button>

                <div className="flex items-center gap-4">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {format(currentDate, "MMMM yyyy", { locale: ptBR })}
                  </h2>
                  <button
                    onClick={goToToday}
                    className="px-4 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
                  >
                    Hoje
                  </button>
                </div>

                <button
                  onClick={goToNextMonth}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <ChevronRightIcon className="w-6 h-6 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              {/* Week days header */}
              <div className="grid grid-cols-7 border-b border-gray-200">
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="px-4 py-3 text-center text-sm font-semibold text-gray-700 bg-gray-50"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7 divide-x divide-y divide-gray-200">
                {calendarDays.map((day, index) => {
                  const dayRosters = getRostersForDate(day);
                  const isCurrentMonth = isSameMonth(day, currentDate);
                  const isToday =
                    format(day, "yyyy-MM-dd") ===
                    format(new Date(), "yyyy-MM-dd");
                  const hasRosters = dayRosters.length > 0;

                  return (
                    <div
                      key={index}
                      className={`min-h-32 p-2 ${
                        !isCurrentMonth ? "bg-gray-50" : "bg-white"
                      } ${isToday ? "bg-blue-50" : ""}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className={`text-sm font-medium ${
                            !isCurrentMonth
                              ? "text-gray-400"
                              : isToday
                                ? "text-blue-700 font-bold"
                                : "text-gray-900"
                          }`}
                        >
                          {format(day, "d")}
                        </span>
                        {hasRosters && (
                          <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-blue-600 rounded-full">
                            {dayRosters.length}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        {dayRosters.slice(0, 2).map((roster) => (
                          <button
                            key={roster._id}
                            onClick={() =>
                              setSelectedDate({
                                date: day,
                                rosters: dayRosters,
                              })
                            }
                            className="w-full text-left px-2 py-1 rounded text-xs hover:shadow-sm transition"
                            style={{
                              backgroundColor: `${roster.sectorColor}20`,
                              borderLeft: `3px solid ${roster.sectorColor}`,
                            }}
                          >
                            <div className="font-medium text-gray-900 truncate">
                              {roster.sectorName}
                            </div>
                            <div className="text-gray-600">
                              {roster.startTime}
                            </div>
                          </button>
                        ))}
                        {dayRosters.length > 2 && (
                          <button
                            onClick={() =>
                              setSelectedDate({
                                date: day,
                                rosters: dayRosters,
                              })
                            }
                            className="w-full text-center text-xs text-blue-600 hover:text-blue-700 py-1"
                          >
                            +{dayRosters.length - 2} mais
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 shadow-xl">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-4 text-gray-700">Carregando...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Day Detail Modal */}
      {selectedDate && (
        <DayDetailModal
          date={selectedDate.date}
          rosters={selectedDate.rosters}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </div>
  );
}

// Modal de detalhes do dia
function DayDetailModal({ date, rosters, onClose }) {
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {format(date, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </h2>
              <p className="text-gray-600 mt-1">
                {rosters.length} {rosters.length === 1 ? "escala" : "escalas"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-3xl leading-none"
            >
              ×
            </button>
          </div>

          <div className="space-y-4">
            {rosters.map((roster) => (
              <div
                key={roster._id}
                className="p-4 rounded-lg border border-gray-200 bg-gray-50"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: roster.sectorColor }}
                    />
                    <h3 className="font-semibold text-gray-900 text-lg">
                      {roster.sectorName}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-3">
                  ⏰ {roster.startTime} - {roster.endTime}
                </p>

                {roster.assignedPeople && roster.assignedPeople.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <UserGroupIcon className="w-5 h-5 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700">
                        Pessoas escaladas ({roster.assignedPeople.length})
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {roster.assignedPeople.map((person, idx) => (
                        <li key={idx} className="text-sm text-gray-600 pl-7">
                          • {person.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
