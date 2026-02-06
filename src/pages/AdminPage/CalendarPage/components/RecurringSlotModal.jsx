import React, { useState } from "react";
import { createRecurringSlots } from "../../../../services/apiService";
import { format, addMonths } from "date-fns";

const WEEKDAYS = [
  { id: 0, label: "Dom", fullName: "Domingo" },
  { id: 1, label: "Seg", fullName: "Segunda" },
  { id: 2, label: "Ter", fullName: "Terça" },
  { id: 3, label: "Qua", fullName: "Quarta" },
  { id: 4, label: "Qui", fullName: "Quinta" },
  { id: 5, label: "Sex", fullName: "Sexta" },
  { id: 6, label: "Sáb", fullName: "Sábado" },
];

export default function RecurringSlotModal({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    startTime: "09:00",
    endTime: "10:00",
    weekdays: [],
    startDate: format(new Date(), "yyyy-MM-dd"),
    endDate: format(addMonths(new Date(), 3), "yyyy-MM-dd"),
    title: "Disponível",
    notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [estimatedSlots, setEstimatedSlots] = useState(0);

  const toggleWeekday = (dayId) => {
    setFormData((prev) => {
      const newWeekdays = prev.weekdays.includes(dayId)
        ? prev.weekdays.filter((id) => id !== dayId)
        : [...prev.weekdays, dayId].sort((a, b) => a - b);

      // Recalcula estimativa
      calculateEstimate(newWeekdays, prev.startDate, prev.endDate);

      return { ...prev, weekdays: newWeekdays };
    });
  };

  const calculateEstimate = (weekdays, startDate, endDate) => {
    if (weekdays.length === 0 || !startDate || !endDate) {
      setEstimatedSlots(0);
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(diffDays / 7);

    // Estimativa aproximada
    const estimate = Math.max(1, weeks * weekdays.length);
    setEstimatedSlots(estimate);
  };

  const handleDateChange = (field, value) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      calculateEstimate(prev.weekdays, updated.startDate, updated.endDate);
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validações
    if (formData.weekdays.length === 0) {
      setError("Selecione pelo menos um dia da semana.");
      return;
    }

    if (formData.endTime <= formData.startTime) {
      setError("O horário de término deve ser posterior ao horário de início.");
      return;
    }

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      setError("A data final deve ser posterior à data inicial.");
      return;
    }

    setSaving(true);

    try {
      // Cria datas completas para o backend
      const baseDate = new Date(formData.startDate);
      const startDateTime = new Date(
        `${format(baseDate, "yyyy-MM-dd")}T${formData.startTime}:00`
      );
      const endDateTime = new Date(
        `${format(baseDate, "yyyy-MM-dd")}T${formData.endTime}:00`
      );

      const payload = {
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        weekdays: formData.weekdays,
        startDate: formData.startDate,
        endDate: formData.endDate,
        title: formData.title || "Disponível",
        notes: formData.notes,
      };

      await createRecurringSlots(payload);
      onSuccess();
    } catch (err) {
      setError(err.message || "Erro ao criar horários recorrentes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              🔁 Criar Horários Recorrentes
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
            >
              ×
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Crie vários horários de uma vez com recorrência semanal
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Horário Base */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-900">
              Horário Base
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Início
                </label>
                <input
                  type="time"
                  required
                  value={formData.startTime}
                  onChange={(e) =>
                    setFormData({ ...formData, startTime: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Término
                </label>
                <input
                  type="time"
                  required
                  value={formData.endTime}
                  onChange={(e) =>
                    setFormData({ ...formData, endTime: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Dias da Semana */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-900">
              Repetir nos dias
            </label>
            <div className="grid grid-cols-7 gap-2">
              {WEEKDAYS.map((day) => (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleWeekday(day.id)}
                  className={`py-2 px-1 text-sm font-medium rounded-lg border-2 transition-all ${
                    formData.weekdays.includes(day.id)
                      ? "bg-purple-600 text-white border-purple-600"
                      : "bg-white text-gray-700 border-gray-300 hover:border-purple-300"
                  }`}
                  title={day.fullName}
                >
                  {day.label}
                </button>
              ))}
            </div>
          </div>

          {/* Período */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-900">
              Período
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">De</label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) =>
                    handleDateChange("startDate", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Até</label>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => handleDateChange("endDate", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Estimativa */}
          {estimatedSlots > 0 && (
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-purple-800">
                <span>💡</span>
                <span>
                  Serão criados aproximadamente{" "}
                  <strong>{estimatedSlots}</strong> horários
                </span>
              </div>
            </div>
          )}

          {/* Título */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título (opcional)
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="Ex: Atendimento Regular"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          {/* Notas */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas internas (opcional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              rows={2}
              placeholder="Observações..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || formData.weekdays.length === 0}
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:bg-purple-300 disabled:cursor-not-allowed"
            >
              {saving ? "Criando..." : "Criar Horários"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
