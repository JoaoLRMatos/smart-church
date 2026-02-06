import React, { useState } from "react";
import {
  format,
  addDays,
  addWeeks,
  subWeeks,
  isSameDay,
  parseISO,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function WeekView({
  slots,
  onSlotClick,
  onTimeSlotClick,
  onNavigate,
}) {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  // Horário ampliado: 6h às 22h
  const [hours] = useState(Array.from({ length: 17 }, (_, i) => i + 6)); // 6-22h

  // Pega a data atual e cria 7 dias A PARTIR de hoje (não domingo)
  const today = currentWeek;
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(today, i));

  const notifyNavigate = (baseDate) => {
    if (typeof onNavigate === "function") {
      const from = startOfWeek(baseDate, { weekStartsOn: 1 });
      const to = endOfWeek(baseDate, { weekStartsOn: 1 });
      onNavigate({ from, to });
    }
  };

  const goToPreviousWeek = () => {
    const next = subWeeks(currentWeek, 1);
    setCurrentWeek(next);
    notifyNavigate(next);
  };
  const goToNextWeek = () => {
    const next = addWeeks(currentWeek, 1);
    setCurrentWeek(next);
    notifyNavigate(next);
  };
  const goToToday = () => {
    const now = new Date();
    setCurrentWeek(now);
    notifyNavigate(now);
  };

  // Organiza slots por dia e hora
  const getSlotsByDayAndHour = () => {
    const slotsByDay = {};

    weekDays.forEach((day) => {
      const dayKey = format(day, "yyyy-MM-dd");
      slotsByDay[dayKey] = {};
    });

    slots.forEach((slot) => {
      const slotDate = parseISO(slot.startTime);
      const dayKey = format(slotDate, "yyyy-MM-dd");
      const hour = slotDate.getHours();

      if (slotsByDay[dayKey]) {
        if (!slotsByDay[dayKey][hour]) {
          slotsByDay[dayKey][hour] = [];
        }
        slotsByDay[dayKey][hour].push(slot);
      }
    });

    return slotsByDay;
  };

  const slotsByDay = getSlotsByDayAndHour();

  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return "bg-gradient-to-br from-green-50 to-green-100 border-green-500 text-green-900";
      case "booked":
        return "bg-gradient-to-br from-blue-50 to-blue-100 border-blue-500 text-blue-900";
      case "blocked":
        return "bg-gradient-to-br from-gray-50 to-gray-100 border-gray-400 text-gray-700";
      default:
        return "bg-gradient-to-br from-gray-50 to-gray-100 border-gray-300 text-gray-600";
    }
  };

  const handleTimeSlotClick = (day, hour) => {
    if (onTimeSlotClick) {
      onTimeSlotClick(day, hour);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg">
      {/* Cabeçalho com navegação */}
      <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex items-center gap-3">
          <button
            onClick={goToPreviousWeek}
            className="p-2 hover:bg-white/80 rounded-lg transition shadow-sm"
            title="Semana anterior"
          >
            <FaChevronLeft className="text-gray-700" />
          </button>
          <button
            onClick={goToToday}
            className="px-4 py-2 text-sm font-semibold rounded-lg transition shadow-sm hover:shadow-md"
            style={{ background: "#5170ff", color: "#fff" }}
          >
            Hoje
          </button>
          <button
            onClick={goToNextWeek}
            className="p-2 hover:bg-white/80 rounded-lg transition shadow-sm"
            title="Próxima semana"
          >
            <FaChevronRight className="text-gray-700" />
          </button>
        </div>
        <div
          className="text-lg font-bold bg-white px-4 py-2 rounded-lg shadow-sm"
          style={{ color: "#1801ad" }}
        >
          {format(today, "d 'de' MMMM", { locale: ptBR })} -{" "}
          {format(addDays(today, 6), "d 'de' MMMM 'de' yyyy", {
            locale: ptBR,
          })}
        </div>
      </div>

      {/* Grade da semana */}
      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-8 min-w-[1000px]">
          {/* Cabeçalho: Hora + Dias da semana */}
          <div className="sticky top-0 bg-gradient-to-br from-gray-100 to-gray-50 border-b-2 border-r border-gray-200 p-2 text-[10px] font-bold text-gray-700 z-10">
            HORA
          </div>
          {weekDays.map((day, idx) => {
            const isToday = isSameDay(day, new Date());
            return (
              <div
                key={idx}
                className={`sticky top-0 border-b-2 border-r border-gray-200 p-1.5 text-center z-10 shadow-sm ${
                  isToday
                    ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white"
                    : "bg-gradient-to-br from-gray-100 to-gray-50"
                }`}
              >
                <div
                  className={`text-[9px] font-bold uppercase tracking-wide ${
                    isToday ? "text-blue-100" : "text-gray-600"
                  }`}
                >
                  {format(day, "EEE", { locale: ptBR })}
                </div>
                <div
                  className={`text-lg font-bold mt-0.5 ${
                    isToday ? "text-white" : "text-gray-800"
                  }`}
                >
                  {format(day, "d")}
                </div>
              </div>
            );
          })}

          {/* Linhas de horas */}
          {hours.map((hour) => (
            <React.Fragment key={hour}>
              {/* Coluna de hora */}
              <div className="border-b border-r p-3 text-sm font-bold bg-gradient-to-r from-gray-50 to-gray-100 sticky left-0 z-5">
                <span className="text-gray-700">
                  {String(hour).padStart(2, "0")}
                </span>
                <span className="text-gray-400 text-xs">:00</span>
              </div>

              {/* Colunas dos dias */}
              {weekDays.map((day, dayIdx) => {
                const dayKey = format(day, "yyyy-MM-dd");
                const slotsInHour = slotsByDay[dayKey]?.[hour] || [];
                const isToday = isSameDay(day, new Date());

                return (
                  <div
                    key={dayIdx}
                    className={`border-b border-r p-1.5 min-h-[45px] cursor-pointer transition-all duration-200 ${
                      isToday ? "bg-blue-50/30" : "bg-white"
                    } hover:bg-blue-100/40 hover:shadow-inner`}
                    onClick={() => handleTimeSlotClick(day, hour)}
                  >
                    {slotsInHour.length > 0 ? (
                      <div className="space-y-1.5">
                        {slotsInHour.map((slot) => {
                          const startTime = parseISO(slot.startTime);
                          const endTime = parseISO(slot.endTime);

                          return (
                            <div
                              key={slot._id}
                              className={`text-xs p-1 rounded shadow-sm border-l-2 transition-all ${
                                slot.source !== "google"
                                  ? "cursor-pointer hover:shadow-md hover:-translate-y-0.5"
                                  : "cursor-default opacity-80"
                              } ${getStatusColor(slot.status)}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (slot.source !== "google" && onSlotClick) {
                                  onSlotClick(slot);
                                }
                              }}
                              title={
                                slot.source === "google"
                                  ? "Evento do Google Calendar (somente leitura)"
                                  : "Clique para editar"
                              }
                            >
                              <div className="flex items-center justify-between gap-1 mb-0.5">
                                <span className="font-bold text-[10px]">
                                  {format(startTime, "HH:mm")} -{" "}
                                  {format(endTime, "HH:mm")}
                                </span>
                                {slot.source && (
                                  <span
                                    className={`text-[8px] px-1 py-0.5 rounded-full font-bold ${
                                      slot.source === "google"
                                        ? "bg-green-500 text-white"
                                        : "bg-blue-500 text-white"
                                    }`}
                                  >
                                    {slot.source === "google" ? "G" : "INT"}
                                  </span>
                                )}
                              </div>
                              {slot.title &&
                                slot.title !== "Disponível (Google)" && (
                                  <div className="text-[9px] opacity-80 truncate">
                                    {slot.title}
                                  </div>
                                )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="text-2xl text-gray-300 font-light">
                          +
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Legenda aprimorada */}
      <div className="flex items-center justify-between gap-6 mt-4 pt-4 border-t bg-gray-50 rounded-b-lg p-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-green-100 border-l-4 border-green-500 shadow-sm"></div>
            <span className="text-sm font-medium text-gray-700">
              Disponível
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-blue-100 border-l-4 border-blue-500 shadow-sm"></div>
            <span className="text-sm font-medium text-gray-700">Agendado</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-gray-100 border-l-4 border-gray-400 shadow-sm"></div>
            <span className="text-sm font-medium text-gray-700">Bloqueado</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 rounded-full bg-green-500 text-white font-bold text-[9px]">
              G
            </span>
            <span className="text-gray-600">Google Calendar</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 rounded-full bg-blue-500 text-white font-bold text-[9px]">
              INT
            </span>
            <span className="text-gray-600">Calendário Interno</span>
          </div>
        </div>
      </div>
    </div>
  );
}
