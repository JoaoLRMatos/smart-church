import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getChecklistByRole,
  upsertChecklist,
  getRoleById,
} from "../../services/rosterService";
import {
  PlusIcon,
  TrashIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

const timingLabels = {
  before: "Antes do evento",
  during: "Durante o evento",
  after: "Depois do evento",
};

const timingColors = {
  before: "bg-blue-100 text-blue-800",
  during: "bg-green-100 text-green-800",
  after: "bg-purple-100 text-purple-800",
};

export default function RoleChecklistEditor() {
  const { sectorId, roleId } = useParams();
  const navigate = useNavigate();
  const [role, setRole] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    timing: "before",
    required: false,
    estimatedMinutes: 0,
  });

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [roleData, checklistData] = await Promise.all([
        getRoleById(sectorId, roleId),
        getChecklistByRole(roleId).catch(() => ({ checklist: null })),
      ]);

      setRole(roleData.role);
      if (checklistData.checklist) {
        const allTasks = [
          ...(checklistData.checklist.tasksByTiming?.before || []),
          ...(checklistData.checklist.tasksByTiming?.during || []),
          ...(checklistData.checklist.tasksByTiming?.after || []),
        ];
        setTasks(allTasks);
      }
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      alert("Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingTask(null);
    setTaskForm({
      title: "",
      description: "",
      timing: "before",
      required: false,
      estimatedMinutes: 0,
    });
    setShowAddModal(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || "",
      timing: task.timing,
      required: task.required,
      estimatedMinutes: task.estimatedMinutes || 0,
    });
    setShowAddModal(true);
  };

  const handleSaveTask = () => {
    if (editingTask) {
      // Editar existente
      setTasks(
        tasks.map((t) =>
          t._id === editingTask._id ? { ...t, ...taskForm } : t,
        ),
      );
    } else {
      // Adicionar nova
      setTasks([
        ...tasks,
        {
          ...taskForm,
          _id: `temp_${Date.now()}`,
          order: tasks.length,
        },
      ]);
    }
    setShowAddModal(false);
  };

  const handleDeleteTask = (taskId) => {
    if (!confirm("Deseja remover esta tarefa?")) return;
    setTasks(tasks.filter((t) => t._id !== taskId));
  };

  const handleSaveChecklist = async () => {
    try {
      setSaving(true);
      await upsertChecklist(roleId, tasks);
      alert("Checklist salvo com sucesso!");
      await loadData();
    } catch (error) {
      console.error("Erro ao salvar checklist:", error);
      alert("Erro ao salvar checklist");
    } finally {
      setSaving(false);
    }
  };

  const tasksByTiming = {
    before: tasks.filter((t) => t.timing === "before"),
    during: tasks.filter((t) => t.timing === "during"),
    after: tasks.filter((t) => t.timing === "after"),
  };

  const totalEstimatedMinutes = tasks.reduce(
    (sum, t) => sum + (t.estimatedMinutes || 0),
    0,
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(`/sectors/${sectorId}/roles`)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Voltar para Funções
        </button>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Checklist: {role?.name}
            </h1>
            <p className="text-gray-600 mt-1">
              Configure as tarefas que esta função deve realizar
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleOpenAddModal}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <PlusIcon className="w-5 h-5" />
              Nova Tarefa
            </button>
            <button
              onClick={handleSaveChecklist}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
            >
              <CheckCircleIcon className="w-5 h-5" />
              {saving ? "Salvando..." : "Salvar Checklist"}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 flex gap-4 text-sm">
          <div className="px-3 py-1 bg-gray-100 rounded">
            <span className="text-gray-600">Total de tarefas:</span>{" "}
            <span className="font-semibold">{tasks.length}</span>
          </div>
          <div className="px-3 py-1 bg-red-100 rounded">
            <span className="text-gray-600">Obrigatórias:</span>{" "}
            <span className="font-semibold">
              {tasks.filter((t) => t.required).length}
            </span>
          </div>
          <div className="px-3 py-1 bg-blue-100 rounded flex items-center gap-1">
            <ClockIcon className="w-4 h-4" />
            <span className="text-gray-600">Tempo estimado:</span>{" "}
            <span className="font-semibold">{totalEstimatedMinutes} min</span>
          </div>
        </div>
      </div>

      {/* Tasks by Timing */}
      <div className="space-y-6">
        {Object.entries(tasksByTiming).map(([timing, timingTasks]) => (
          <div key={timing} className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                {timingLabels[timing]}
              </h2>
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${timingColors[timing]}`}
              >
                {timingTasks.length} tarefa(s)
              </span>
            </div>

            {timingTasks.length > 0 ? (
              <div className="space-y-2">
                {timingTasks.map((task) => (
                  <div
                    key={task._id}
                    className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900">
                          {task.title}
                        </h3>
                        {task.required && (
                          <span className="px-2 py-0.5 bg-red-100 text-red-800 text-xs rounded">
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
                        <p className="text-sm text-gray-600">
                          {task.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditTask(task)}
                        className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task._id)}
                        className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>Nenhuma tarefa neste momento</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {tasks.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <CheckCircleIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Nenhuma tarefa cadastrada
          </h3>
          <p className="text-gray-600 mb-6">
            Adicione tarefas para que pessoas com esta função saibam o que fazer
          </p>
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <PlusIcon className="w-5 h-5" />
            Adicionar Primeira Tarefa
          </button>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                {editingTask ? "Editar Tarefa" : "Nova Tarefa"}
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Título *
                </label>
                <input
                  type="text"
                  required
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, title: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Revisar material didático"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição
                </label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, description: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Detalhe o que precisa ser feito..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quando? *
                  </label>
                  <select
                    value={taskForm.timing}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, timing: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="before">Antes do evento</option>
                    <option value="during">Durante o evento</option>
                    <option value="after">Depois do evento</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tempo estimado (min)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={taskForm.estimatedMinutes}
                    onChange={(e) =>
                      setTaskForm({
                        ...taskForm,
                        estimatedMinutes: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={taskForm.required}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, required: e.target.checked })
                    }
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Esta tarefa é obrigatória
                  </span>
                </label>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex gap-3 justify-end">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveTask}
                disabled={!taskForm.title}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {editingTask ? "Atualizar" : "Adicionar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
