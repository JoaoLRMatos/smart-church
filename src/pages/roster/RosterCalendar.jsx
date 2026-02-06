import { useState, useEffect } from "react";
import { getRostersCalendar } from "../../services/rosterService";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  parseISO,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import { ptBR } from "date-fns/locale";

export default function RosterCalendar() {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [rosters, setRosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    loadRosters();
  }, [currentDate]);

  const loadRosters = async () => {
    setLoading(true);
    try {
      const start = startOfMonth(currentDate);
      const end = endOfMonth(currentDate);

      const data = await getRostersCalendar({
        startDate: format(start, "yyyy-MM-dd"),
        endDate: format(end, "yyyy-MM-dd"),
      });

      setRosters(data.rosters || []);
    } catch (error) {
      console.error("Erro ao carregar escalas:", error);
      alert("Erro ao carregar escalas");
    } finally {
      setLoading(false);
    }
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
    // Compara apenas a data (yyyy-MM-dd) ignorando timezone
    const dateStr = format(date, "yyyy-MM-dd");
    return rosters.filter((roster) => {
      // Extrai apenas a parte da data (yyyy-MM-dd) da string ISO
      const rosterDateStr = roster.date.substring(0, 10);
      return rosterDateStr === dateStr;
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
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Calendário de Escalas
          </h1>
          <p className="text-gray-600 mt-1">
            Visualize todas as escalas do mês
          </p>
        </div>
        <button
          onClick={() => navigate("/rosters/assignment")}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <CalendarIcon className="w-5 h-5" />
          Nova Escala
        </button>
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

      {/* Calendar */}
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
            const isToday = isSameDay(day, new Date());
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
                          ? "text-blue-700"
                          : "text-gray-900"
                    }`}
                  >
                    {format(day, "d")}
                  </span>
                  {hasRosters && (
                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-blue-600 rounded-full">
                      {dayRosters.length}
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  {dayRosters.slice(0, 3).map((roster) => (
                    <button
                      key={roster._id}
                      onClick={() => navigate(`/rosters/${roster._id}`)}
                      className="w-full text-left px-2 py-1 rounded text-xs hover:shadow-sm transition"
                      style={{
                        backgroundColor: `${roster.sectorColor}20`,
                        borderLeft: `3px solid ${roster.sectorColor}`,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 truncate">
                          {roster.sectorName}
                        </span>
                        {roster.isUnderstaffed && (
                          <span className="text-orange-600 text-xs">⚠️</span>
                        )}
                      </div>
                      <div className="text-gray-600">{roster.startTime}</div>
                    </button>
                  ))}
                  {dayRosters.length > 3 && (
                    <button
                      onClick={() => setSelectedDate(day)}
                      className="w-full text-center text-xs text-blue-600 hover:text-blue-700 py-1"
                    >
                      +{dayRosters.length - 3} mais
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap gap-4 justify-center text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-50 border-2 border-blue-600 rounded"></div>
          <span>Hoje</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-orange-600">⚠️</span>
          <span>Escala incompleta</span>
        </div>
      </div>

      {/* Day Detail Modal */}
      {selectedDate && (
        <DayDetailModal
          date={selectedDate}
          rosters={getRostersForDate(selectedDate)}
          onClose={() => setSelectedDate(null)}
          onNavigate={(rosterId) => {
            setSelectedDate(null);
            navigate(`/rosters/${rosterId}`);
          }}
        />
      )}
    </div>
  );
}

// Day Detail Modal
function DayDetailModal({ date, rosters, onClose, onNavigate }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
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
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          <div className="space-y-3">
            {rosters.map((roster) => (
              <button
                key={roster._id}
                onClick={() => onNavigate(roster._id)}
                className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-400 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: roster.sectorColor }}
                    />
                    <h3 className="font-semibold text-gray-900">
                      {roster.sectorName}
                    </h3>
                  </div>
                  {roster.isUnderstaffed && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      Incompleta
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  {roster.startTime} - {roster.endTime}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {roster.assignedCount}{" "}
                  {roster.assignedCount === 1 ? "pessoa" : "pessoas"}{" "}
                  atribuída(s)
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
