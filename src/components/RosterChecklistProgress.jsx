import { useState, useEffect } from "react";
import {
  getRosterChecklistSummary,
  initializeRosterChecklists,
} from "../services/rosterService";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon,
  UserGroupIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";

export default function RosterChecklistProgress({ rosterId }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);

  useEffect(() => {
    if (rosterId) {
      loadSummary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rosterId]);

  const loadSummary = async () => {
    try {
      setLoading(true);
      const data = await getRosterChecklistSummary(rosterId);
      setSummary(data.summary);
    } catch (error) {
      console.error("Erro ao carregar resumo:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInitialize = async () => {
    if (!confirm("Inicializar checklists para todas as pessoas escaladas?")) {
      return;
    }

    try {
      setInitializing(true);
      await initializeRosterChecklists(rosterId);
      alert("Checklists inicializados com sucesso!");
      await loadSummary();
    } catch (error) {
      console.error("Erro ao inicializar:", error);
      alert("Erro ao inicializar checklists");
    } finally {
      setInitializing(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!summary || summary.totalPeople === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">
            Progresso dos Checklists
          </h3>
        </div>
        <div className="text-center py-8">
          <UserGroupIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-4">
            Nenhum checklist inicializado ainda
          </p>
          <button
            onClick={handleInitialize}
            disabled={initializing}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            <SparklesIcon className="w-5 h-5" />
            {initializing ? "Inicializando..." : "Inicializar Checklists"}
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "text-green-600 bg-green-50";
      case "in_progress":
        return "text-blue-600 bg-blue-50";
      case "overdue":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "completed":
        return "Completo";
      case "in_progress":
        return "Em progresso";
      case "overdue":
        return "Atrasado";
      default:
        return "Não iniciado";
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900">
          Progresso dos Checklists
        </h3>
        <div className="text-sm text-gray-600">
          {summary.totalPeople} pessoa(s) escalada(s)
        </div>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="bg-green-50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-green-600">
            {summary.completed}
          </div>
          <div className="text-xs text-green-700">Completos</div>
        </div>
        <div className="bg-blue-50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-blue-600">
            {summary.inProgress}
          </div>
          <div className="text-xs text-blue-700">Em progresso</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-gray-600">
            {summary.notStarted}
          </div>
          <div className="text-xs text-gray-700">Não iniciados</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {summary.averageCompletion}%
          </div>
          <div className="text-xs text-purple-700">Média</div>
        </div>
      </div>

      {/* Alert for incomplete required tasks */}
      {!summary.allRequiredComplete && (
        <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-center gap-2">
          <ExclamationCircleIcon className="w-5 h-5 text-orange-600 flex-shrink-0" />
          <span className="text-sm text-orange-700">
            Algumas pessoas ainda não completaram todas as tarefas obrigatórias
          </span>
        </div>
      )}

      {/* People Progress List */}
      <div className="space-y-3">
        {summary.people.map((person) => (
          <div
            key={person._id}
            className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
                  {person.personId?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {person.personId?.name}
                  </p>
                  {person.roleId && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full text-white"
                      style={{
                        backgroundColor: person.roleId.color || "#6B7280",
                      }}
                    >
                      {person.roleId.name}
                    </span>
                  )}
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(person.status)}`}
              >
                {getStatusLabel(person.status)}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mb-2">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Progresso</span>
                <span>{person.completionPercentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    person.completionPercentage === 100
                      ? "bg-green-500"
                      : person.completionPercentage > 50
                        ? "bg-blue-500"
                        : "bg-orange-500"
                  }`}
                  style={{ width: `${person.completionPercentage}%` }}
                ></div>
              </div>
            </div>

            {/* Required Tasks Status */}
            {person.allRequiredCompleted ? (
              <div className="flex items-center gap-1 text-xs text-green-700">
                <CheckCircleIcon className="w-4 h-4" />
                <span>Todas obrigatórias completas</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-xs text-orange-700">
                <ExclamationCircleIcon className="w-4 h-4" />
                <span>Faltam tarefas obrigatórias</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
