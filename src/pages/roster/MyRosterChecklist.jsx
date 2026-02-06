import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getPersonChecklistProgress,
  markTaskCompleted,
  unmarkTaskCompleted,
  getRosterById,
} from "../../services/rosterService";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import { format } from "date-fns";

const timingLabels = {
  before: "Antes do evento",
  during: "Durante o evento",
  after: "Depois do evento",
};

const timingColors = {
  before: "bg-blue-50 border-blue-200",
  during: "bg-green-50 border-green-200",
  after: "bg-purple-50 border-purple-200",
};

export default function MyRosterChecklist() {
  const { rosterId } = useParams();
  const navigate = useNavigate();
  const [roster, setRoster] = useState(null);
  const [checklistData, setChecklistData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState({});

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rosterId]);

  const loadData = async () => {
    try {
      setLoading(true);

      // Busca dados da escala
      const rosterData = await getRosterById(rosterId);
      setRoster(rosterData.roster);

      // Busca progresso do checklist (usa o ID do usuário logado)
      // TODO: pegar personId do contexto de autenticação
      // Por enquanto, vamos pegar do primeiro assignedPeople
      const personId = rosterData.roster.assignedPeople[0]?.personId._id;

      if (personId) {
        const checklistProgress = await getPersonChecklistProgress(
          rosterId,
          personId,
        );
        setChecklistData(checklistProgress);
      }
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      alert("Erro ao carregar checklist");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (taskId, isCompleted) => {
    const personId = roster.assignedPeople[0]?.personId._id;
    if (!personId) return;

    setProcessing({ ...processing, [taskId]: true });

    try {
      if (isCompleted) {
        await unmarkTaskCompleted(rosterId, personId, taskId);
      } else {
        await markTaskCompleted(rosterId, personId, taskId);
      }
      await loadData();
    } catch (error) {
      console.error("Erro ao atualizar tarefa:", error);
      alert("Erro ao atualizar tarefa");
    } finally {
      setProcessing({ ...processing, [taskId]: false });
    }
  };

  const isTaskCompleted = (taskId) => {
    if (!checklistData?.completion) return false;
    return checklistData.completion.completedTasks.some(
      (ct) => ct.taskId === taskId,
    );
  };

  const getTasksByTiming = () => {
    if (!checklistData?.checklist?.tasksByTiming)
      return { before: [], during: [], after: [] };
    return checklistData.checklist.tasksByTiming;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!checklistData?.hasRole) {
    return (
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate(`/rosters/${rosterId}`)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Voltar para Escala
        </button>
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <ExclamationCircleIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Nenhum checklist disponível
          </h3>
          <p className="text-gray-600">
            Você não possui uma função com checklist atribuída nesta escala.
          </p>
        </div>
      </div>
    );
  }

  if (!checklistData?.checklist) {
    return (
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate(`/rosters/${rosterId}`)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Voltar para Escala
        </button>
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <ExclamationCircleIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Checklist não configurado
          </h3>
          <p className="text-gray-600">
            Esta função ainda não possui um checklist configurado.
          </p>
        </div>
      </div>
    );
  }

  const tasksByTiming = getTasksByTiming();
  const progress = checklistData.progress || {};

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(`/rosters/${rosterId}`)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Voltar para Escala
        </button>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Meu Checklist
          </h1>
          <p className="text-gray-600">
            {roster?.sectorId?.name} -{" "}
            {format(new Date(roster?.date), "dd/MM/yyyy")}
          </p>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">
                Progresso: {progress.completedTasks || 0} de{" "}
                {progress.totalTasks || 0} tarefas
              </span>
              <span className="text-sm font-medium text-gray-700">
                {progress.percentage || 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all ${
                  progress.percentage === 100
                    ? "bg-green-500"
                    : progress.percentage > 50
                      ? "bg-blue-500"
                      : "bg-orange-500"
                }`}
                style={{ width: `${progress.percentage || 0}%` }}
              ></div>
            </div>

            {/* Required Tasks Status */}
            {progress.requiredTasks > 0 && (
              <div className="mt-3">
                {progress.allRequiredCompleted ? (
                  <div className="flex items-center gap-2 text-green-700 text-sm">
                    <CheckCircleIcon className="w-5 h-5" />
                    <span className="font-medium">
                      Todas as tarefas obrigatórias foram concluídas!
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-orange-700 text-sm">
                    <ExclamationCircleIcon className="w-5 h-5" />
                    <span className="font-medium">
                      {progress.completedRequiredTasks || 0} de{" "}
                      {progress.requiredTasks} tarefas obrigatórias concluídas
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tasks by Timing */}
      <div className="space-y-6">
        {Object.entries(tasksByTiming).map(([timing, tasks]) => {
          if (!tasks || tasks.length === 0) return null;

          return (
            <div
              key={timing}
              className={`bg-white rounded-lg shadow-sm p-6 border-2 ${timingColors[timing]}`}
            >
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                {timingLabels[timing]}
              </h2>

              <div className="space-y-3">
                {tasks.map((task) => {
                  const isCompleted = isTaskCompleted(task._id);
                  const isProcessing = processing[task._id];

                  return (
                    <div
                      key={task._id}
                      className={`border-2 rounded-lg p-4 transition-all ${
                        isCompleted
                          ? "border-green-300 bg-green-50"
                          : "border-gray-200 bg-white hover:border-blue-300"
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isCompleted}
                          disabled={isProcessing}
                          onChange={() =>
                            handleToggleTask(task._id, isCompleted)
                          }
                          className="w-6 h-6 mt-0.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer disabled:opacity-50"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3
                              className={`font-semibold ${
                                isCompleted
                                  ? "text-green-900 line-through"
                                  : "text-gray-900"
                              }`}
                            >
                              {task.title}
                            </h3>
                            {task.required && (
                              <span className="px-2 py-0.5 bg-red-100 text-red-800 text-xs rounded font-medium">
                                Obrigatória
                              </span>
                            )}
                            {task.estimatedMinutes > 0 && (
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded flex items-center gap-1">
                                <ClockIcon className="w-3 h-3" />
                                {task.estimatedMinutes} min
                              </span>
                            )}
                          </div>
                          {task.description && (
                            <p
                              className={`text-sm ${
                                isCompleted ? "text-green-700" : "text-gray-600"
                              }`}
                            >
                              {task.description}
                            </p>
                          )}
                        </div>
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Completion Message */}
      {progress.percentage === 100 && (
        <div className="mt-6 bg-green-50 border-2 border-green-300 rounded-lg p-6 text-center">
          <CheckCircleIcon className="w-16 h-16 text-green-600 mx-auto mb-3" />
          <h3 className="text-xl font-bold text-green-900 mb-2">
            Parabéns! Você completou todas as tarefas! 🎉
          </h3>
          <p className="text-green-700">
            Seu checklist está 100% concluído. Obrigado pela dedicação!
          </p>
        </div>
      )}
    </div>
  );
}
