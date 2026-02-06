import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getSectorById,
  getRolesBySector,
  createRole,
  updateRole,
  deleteRole,
  createDefaultRoles,
} from "../../services/rosterService";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  SparklesIcon,
  ArrowLeftIcon,
  ClipboardDocumentListIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";

export default function SectorRoles() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sector, setSector] = useState(null);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    minRequired: 0,
    maxAllowed: 1,
    priority: 1,
    color: "#6B7280",
    requiredSkills: [],
    permissions: {
      canReplace: false,
      canApproveReplacements: false,
      receivesLeaderNotifications: false,
    },
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [sectorData, rolesData] = await Promise.all([
        getSectorById(id),
        getRolesBySector(id),
      ]);
      setSector(sectorData.sector);
      setRoles(rolesData.roles || []);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      alert("Erro ao carregar dados do setor");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCreateDefaultRoles = async () => {
    if (
      !confirm(
        "Criar roles padrão para este setor? Isso adicionará roles baseados no tipo do setor.",
      )
    ) {
      return;
    }

    try {
      await createDefaultRoles(id);
      alert("Roles padrão criados com sucesso!");
      await loadData();
    } catch (error) {
      console.error("Erro ao criar roles padrão:", error);
      alert(error.response?.data?.error || "Erro ao criar roles padrão");
    }
  };

  const handleOpenModal = (role = null) => {
    if (role) {
      setEditingRole(role);
      setFormData({
        name: role.name,
        description: role.description || "",
        minRequired: role.minRequired,
        maxAllowed: role.maxAllowed,
        priority: role.priority,
        color: role.color,
        requiredSkills: role.requiredSkills || [],
        permissions: role.permissions || {
          canReplace: false,
          canApproveReplacements: false,
          receivesLeaderNotifications: false,
        },
      });
    } else {
      setEditingRole(null);
      setFormData({
        name: "",
        description: "",
        minRequired: 0,
        maxAllowed: 1,
        priority: roles.length + 1,
        color: "#6B7280",
        requiredSkills: [],
        permissions: {
          canReplace: false,
          canApproveReplacements: false,
          receivesLeaderNotifications: false,
        },
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingRole(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingRole) {
        await updateRole(id, editingRole._id, formData);
        alert("Role atualizado com sucesso!");
      } else {
        await createRole(id, formData);
        alert("Role criado com sucesso!");
      }
      handleCloseModal();
      await loadData();
    } catch (error) {
      console.error("Erro ao salvar role:", error);
      alert(error.response?.data?.error || "Erro ao salvar role");
    }
  };

  const handleDelete = async (roleId) => {
    if (!confirm("Tem certeza que deseja deletar este role?")) {
      return;
    }

    try {
      await deleteRole(id, roleId);
      alert("Role deletado com sucesso!");
      await loadData();
    } catch (error) {
      console.error("Erro ao deletar role:", error);
      alert(error.response?.data?.error || "Erro ao deletar role");
    }
  };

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
          onClick={() => navigate("/sectors")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Voltar para Setores
        </button>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Funções do Setor: {sector?.name}
            </h1>
            <p className="text-gray-600 mt-1">
              Gerencie as funções (roles) disponíveis neste setor
            </p>
          </div>

          <div className="flex gap-3">
            {roles.length === 0 && (
              <button
                onClick={handleCreateDefaultRoles}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
              >
                <SparklesIcon className="w-5 h-5" />
                Criar Roles Padrão
              </button>
            )}
            <button
              onClick={() => navigate(`/sectors/${id}/managers`)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              title="Gerenciar Gerentes do Setor"
            >
              <ShieldCheckIcon className="w-5 h-5" />
              Gerentes
            </button>
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <PlusIcon className="w-5 h-5" />
              Nova Função
            </button>
          </div>
        </div>
      </div>

      {/* Roles List */}
      {roles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map((role) => (
            <div
              key={role._id}
              className="bg-white rounded-lg shadow-sm p-6 border-l-4"
              style={{ borderLeftColor: role.color }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">
                    {role.name}
                  </h3>
                  {role.description && (
                    <p className="text-sm text-gray-600 mt-1">
                      {role.description}
                    </p>
                  )}
                </div>
                <div
                  className="w-8 h-8 rounded-full flex-shrink-0"
                  style={{ backgroundColor: role.color }}
                ></div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Mínimo:</span>
                  <span className="font-medium">{role.minRequired}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Máximo:</span>
                  <span className="font-medium">{role.maxAllowed}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Prioridade:</span>
                  <span className="font-medium">{role.priority}</span>
                </div>
              </div>

              {role.permissions && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-xs font-semibold text-gray-700 mb-2">
                    Permissões:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {role.permissions.canApproveReplacements && (
                      <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">
                        Líder
                      </span>
                    )}
                    {role.permissions.receivesLeaderNotifications && (
                      <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                        Notificações
                      </span>
                    )}
                    {role.permissions.canReplace && (
                      <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                        Substituir
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() =>
                    navigate(`/sectors/${id}/roles/${role._id}/checklist`)
                  }
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition"
                  title="Editar checklist"
                >
                  <ClipboardDocumentListIcon className="w-4 h-4" />
                  Checklist
                </button>
                <button
                  onClick={() => handleOpenModal(role)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition"
                >
                  <PencilIcon className="w-4 h-4" />
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(role._id)}
                  className="px-3 py-2 bg-red-50 text-red-600 rounded hover:bg-red-100 transition"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <SparklesIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Nenhuma função cadastrada
          </h3>
          <p className="text-gray-600 mb-6">
            Crie roles padrão ou adicione manualmente as funções deste setor
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleCreateDefaultRoles}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
            >
              <SparklesIcon className="w-5 h-5" />
              Criar Roles Padrão
            </button>
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <PlusIcon className="w-5 h-5" />
              Adicionar Manualmente
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingRole ? "Editar Função" : "Nova Função"}
                </h2>
              </div>

              <div className="p-6 space-y-4">
                {/* Nome */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome da Função *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Vocalista, Professor, Líder..."
                  />
                </div>

                {/* Descrição */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descrição
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={2}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Descreva as responsabilidades desta função..."
                  />
                </div>

                {/* Min/Max e Prioridade */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mínimo *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.minRequired}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          minRequired: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Máximo *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.maxAllowed}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          maxAllowed: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prioridade *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.priority}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          priority: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Cor */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cor
                  </label>
                  <div className="flex gap-3 items-center">
                    <input
                      type="color"
                      value={formData.color}
                      onChange={(e) =>
                        setFormData({ ...formData, color: e.target.value })
                      }
                      className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.color}
                      onChange={(e) =>
                        setFormData({ ...formData, color: e.target.value })
                      }
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="#6B7280"
                    />
                  </div>
                </div>

                {/* Permissões */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Permissões
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.permissions.canApproveReplacements}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              canApproveReplacements: e.target.checked,
                            },
                          })
                        }
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">
                        Pode aprovar substituições (Líder)
                      </span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={
                          formData.permissions.receivesLeaderNotifications
                        }
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              receivesLeaderNotifications: e.target.checked,
                            },
                          })
                        }
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">
                        Recebe notificações de liderança
                      </span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.permissions.canReplace}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            permissions: {
                              ...formData.permissions,
                              canReplace: e.target.checked,
                            },
                          })
                        }
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">
                        Pode substituir outras pessoas
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {editingRole ? "Atualizar" : "Criar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
