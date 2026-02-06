import React, { useState, useEffect } from "react";
import {
  listAvailabilitySlots,
  deleteAvailabilitySlot,
  getMyTenantSettings,
  listGoogleCalendarEvents,
} from "../../../services/apiService";
import {
  format,
  startOfMonth,
  endOfMonth,
  addMonths,
  subMonths,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import SlotModal from "./components/SlotModal";
import RecurringSlotModal from "./components/RecurringSlotModal";
import WeekView from "./components/WeekView";
import {
  FaPlus,
  FaCalendarAlt,
  FaTrash,
  FaEdit,
  FaClock,
  FaChevronLeft,
  FaChevronRight,
  FaList,
  FaCalendarWeek,
} from "react-icons/fa";

export default function CalendarPage() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [availabilitySource, setAvailabilitySource] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [viewMode, setViewMode] = useState("list"); // 'list' ou 'week'

  // Carrega as configurações primeiro
  useEffect(() => {
    loadSettings();
  }, []);

  // Carrega os slots quando o mês ou a fonte mudar
  useEffect(() => {
    if (availabilitySource) {
      loadSlots();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMonth, availabilitySource]);

  const loadSettings = async () => {
    try {
      const settings = await getMyTenantSettings();
      const source = settings.availabilitySource || "internal";
      console.log("⚙️ Configuração carregada - availabilitySource:", source);
      setAvailabilitySource(source);
    } catch (error) {
      console.error("❌ Erro ao carregar configurações:", error);
      setAvailabilitySource("internal"); // Fallback
    }
  };

  const loadSlots = async () => {
    setLoading(true);
    try {
      const monthStart = startOfMonth(currentMonth);
      const monthEnd = endOfMonth(currentMonth);

      console.log("🔍 loadSlots - availabilitySource:", availabilitySource);
      console.log(
        "📅 Período:",
        monthStart.toISOString(),
        "até",
        monthEnd.toISOString()
      );

      let allSlots = [];

      // Busca slots internos se a fonte for 'internal' ou 'both'
      if (availabilitySource === "internal" || availabilitySource === "both") {
        try {
          console.log("📥 Buscando slots internos...");
          const response = await listAvailabilitySlots({
            from: monthStart.toISOString(),
            to: monthEnd.toISOString(),
            status: "available",
          });
          console.log(
            "✅ Slots internos recebidos:",
            response.slots?.length || 0
          );
          allSlots = [...allSlots, ...(response.slots || [])];
        } catch (error) {
          console.error("❌ Erro ao carregar slots internos:", error);
        }
      }

      // Busca eventos do Google Calendar se a fonte for 'google' ou 'both'
      if (availabilitySource === "google" || availabilitySource === "both") {
        try {
          console.log("📥 Buscando eventos do Google...");
          const response = await listGoogleCalendarEvents({
            from: monthStart.toISOString(),
            to: monthEnd.toISOString(),
          });
          console.log(
            "✅ Eventos Google recebidos:",
            response.events?.length || 0
          );
          allSlots = [...allSlots, ...(response.events || [])];
        } catch (error) {
          console.error("❌ Erro ao carregar eventos do Google:", error);
        }
      }

      // Ordena por data
      allSlots.sort((a, b) => {
        const aTime = new Date(a.startTime).getTime();
        const bTime = new Date(b.startTime).getTime();
        return aTime - bTime;
      });

      console.log("📊 Total de slots após merge:", allSlots.length);
      setSlots(allSlots);
    } catch (error) {
      console.error("❌ Erro geral ao carregar slots:", error);
      setFeedback({ type: "error", msg: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (!window.confirm("Tem certeza que deseja deletar este horário?")) {
      return;
    }

    try {
      await deleteAvailabilitySlot(slotId);
      setFeedback({ type: "success", msg: "Horário deletado com sucesso!" });
      loadSlots();
    } catch (error) {
      setFeedback({ type: "error", msg: error.message });
    }
  };

  const handleEditSlot = (slot) => {
    setSelectedSlot(slot);
    setShowSlotModal(true);
  };

  const handleSlotCreated = () => {
    setShowSlotModal(false);
    setShowRecurringModal(false);
    setSelectedSlot(null);
    setFeedback({ type: "success", msg: "Horário(s) criado(s) com sucesso!" });
    loadSlots();
  };

  const previousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const groupSlotsByDate = () => {
    const grouped = {};
    slots.forEach((slot) => {
      const dateKey = format(new Date(slot.startTime), "yyyy-MM-dd");
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(slot);
    });
    return grouped;
  };

  const slotsByDate = groupSlotsByDate();

  // Mostra loading enquanto carrega as configurações
  if (availabilitySource === null) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-gray-500 mb-2">Carregando configurações...</div>
        </div>
      </div>
    );
  }

  const handleTimeSlotClick = (day, hour) => {
    // Pré-preenche o modal com a data/hora clicada
    const slotDate = new Date(day);
    slotDate.setHours(hour, 0, 0, 0);

    setSelectedSlot({
      date: format(slotDate, "yyyy-MM-dd"),
      startTime: `${String(hour).padStart(2, "0")}:00`,
      endTime: `${String(hour + 1).padStart(2, "0")}:00`,
    });
    setShowSlotModal(true);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            📅 Calendário de Disponibilidade
          </h1>
          <p className="text-sm text-gray-600">
            Gerencie seus horários disponíveis para agendamento
          </p>
        </div>
        <div className="flex gap-2">
          {/* Toggle de visualização */}
          <div className="flex rounded-lg border border-gray-300 overflow-hidden">
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-2 px-3 py-2 text-sm transition ${
                viewMode === "list"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <FaList /> Lista
            </button>
            <button
              onClick={() => setViewMode("week")}
              className={`flex items-center gap-2 px-3 py-2 text-sm transition ${
                viewMode === "week"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <FaCalendarWeek /> Agenda
            </button>
          </div>

          <button
            onClick={() => {
              setSelectedSlot(null);
              setShowSlotModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FaPlus /> Criar Horário
          </button>
          <button
            onClick={() => setShowRecurringModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <FaClock /> Horários Recorrentes
          </button>
        </div>
      </div>

      {/* Info da fonte */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
        <div className="flex items-center gap-2">
          <span className="font-medium text-blue-900">
            Fonte de disponibilidade:
          </span>
          <span className="text-blue-700">
            {availabilitySource === "google" && "Google Calendar"}
            {availabilitySource === "internal" && "Calendário Interno"}
            {availabilitySource === "both" &&
              "Google Calendar + Calendário Interno"}
          </span>
          <a
            href="/admin/settings?tab=google"
            className="ml-auto text-blue-600 hover:text-blue-800 underline"
          >
            Alterar
          </a>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          className={`mb-4 p-4 rounded-lg ${
            feedback.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {feedback.msg}
          <button
            onClick={() => setFeedback(null)}
            className="ml-4 underline hover:no-underline"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Visualização de Agenda Semanal */}
      {viewMode === "week" && (
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 h-[600px]">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500">Carregando...</div>
            </div>
          ) : (
            <WeekView
              slots={slots}
              onSlotClick={handleEditSlot}
              onTimeSlotClick={handleTimeSlotClick}
            />
          )}
        </div>
      )}

      {/* Visualização de Lista */}
      {viewMode === "list" && (
        <>
          {/* Month Navigator */}
          <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div className="flex items-center justify-between">
              <button
                onClick={previousMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FaChevronLeft className="text-gray-600" />
              </button>
              <h2 className="text-lg font-semibold text-gray-900">
                {format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR })}
              </h2>
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FaChevronRight className="text-gray-600" />
              </button>
            </div>
          </div>

          {/* Slots List */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">
                Horários Disponíveis ({slots.length})
              </h3>
            </div>

            {loading ? (
              <div className="p-8 text-center text-gray-500">
                Carregando horários...
              </div>
            ) : slots.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <FaCalendarAlt className="text-gray-300 text-5xl mx-auto mb-3" />
                <p className="text-lg mb-2">Nenhum horário criado ainda</p>
                <p className="text-sm">
                  Clique em "Criar Horário" para adicionar slots de
                  disponibilidade
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {Object.keys(slotsByDate)
                  .sort()
                  .map((dateKey) => (
                    <div key={dateKey} className="p-4">
                      <div className="font-medium text-gray-900 mb-3">
                        {format(new Date(dateKey), "EEEE, dd 'de' MMMM", {
                          locale: ptBR,
                        })}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {slotsByDate[dateKey].map((slot) => (
                          <div
                            key={slot._id}
                            className="p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
                                    <FaClock className="text-blue-500 text-xs" />
                                    {format(new Date(slot.startTime), "HH:mm")}{" "}
                                    - {format(new Date(slot.endTime), "HH:mm")}
                                  </div>
                                  <span
                                    className={`text-xs px-2 py-0.5 rounded-full ${
                                      slot.source === "google"
                                        ? "bg-green-100 text-green-700"
                                        : "bg-blue-100 text-blue-700"
                                    }`}
                                  >
                                    {slot.source === "google"
                                      ? "Google"
                                      : "Interno"}
                                  </span>
                                </div>
                                <div className="text-xs text-gray-600">
                                  {slot.durationMinutes} minutos
                                </div>
                                {slot.isRecurring && (
                                  <div className="mt-1 text-xs text-purple-600">
                                    🔁 Recorrente
                                  </div>
                                )}
                              </div>
                              {slot.source !== "google" && (
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => handleEditSlot(slot)}
                                    className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                    title="Editar"
                                  >
                                    <FaEdit className="text-xs" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteSlot(slot._id)}
                                    className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                    title="Deletar"
                                  >
                                    <FaTrash className="text-xs" />
                                  </button>
                                </div>
                              )}
                              {slot.source === "google" && (
                                <div className="text-xs text-gray-500 italic">
                                  Gerenciar no Google Calendar
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Modals */}
      {showSlotModal && (
        <SlotModal
          slot={selectedSlot}
          onClose={() => {
            setShowSlotModal(false);
            setSelectedSlot(null);
          }}
          onSuccess={handleSlotCreated}
        />
      )}

      {showRecurringModal && (
        <RecurringSlotModal
          onClose={() => setShowRecurringModal(false)}
          onSuccess={handleSlotCreated}
        />
      )}
    </div>
  );
}
