import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getSectors,
  createSector,
  updateSector,
  deleteSector,
} from "../../services/rosterService";
import { getPersons } from "../../services/rosterService";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  UserGroupIcon,
  SwatchIcon,
  Cog6ToothIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";

export default function SectorManagement() {
  const navigate = useNavigate();
  const [sectors, setSectors] = useState([]);
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSector, setEditingSector] = useState(null);

  useEffect(() => {
    loadSectors();
    loadPersons();
  }, []);

  const loadSectors = async () => {
    setLoading(true);
    try {
      const data = await getSectors();
      setSectors(data.sectors || []);
    } catch (error) {
      console.error("Erro ao carregar setores:", error);
      alert("Erro ao carregar setores");
    } finally {
      setLoading(false);
    }
  };

  const loadPersons = async () => {
    try {
      const data = await getPersons({ status: "active", limit: 500 });
      setPersons(data.persons || []);
    } catch (error) {
      console.error("Erro ao carregar pessoas:", error);
    }
  };

  const handleCreate = () => {
    setEditingSector(null);
    setShowModal(true);
  };

  const handleEdit = (sector) => {
    setEditingSector(sector);
    setShowModal(true);
  };

  const handleDelete = async (sector) => {
    if (!confirm(`Deseja realmente desativar o setor "${sector.name}"?`))
      return;

    try {
      await deleteSector(sector._id);
      alert("Setor desativado com sucesso");
      loadSectors();
    } catch (error) {
      console.error("Erro ao desativar setor:", error);
      alert("Erro ao desativar setor");
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Setores</h1>
          <p className="text-gray-600 mt-1">
            Gerencie os setores/ministérios da organização
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <PlusIcon className="w-5 h-5" />
          Novo Setor
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sectors.map((sector) => (
            <div
              key={sector._id}
              className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition"
            >
              {/* Color Header */}
              <div className="h-3" style={{ backgroundColor: sector.color }} />

              <div className="p-6">
                {/* Title */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      {sector.name}
                    </h3>
                    {sector.leaderId && (
                      <p className="text-sm text-gray-600">
                        Líder: {sector.leaderId.name}
                      </p>
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      sector.status === "active"
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {sector.status === "active" ? "Ativo" : "Inativo"}
                  </span>
                </div>

                {/* Description */}
                {sector.description && (
                  <p className="text-sm text-gray-600 mb-4">
                    {sector.description}
                  </p>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4 py-4 border-y border-gray-200">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Mínimo</p>
                    <p className="text-2xl font-bold text-gray-900 flex items-center gap-1">
                      <UserGroupIcon className="w-5 h-5 text-gray-400" />
                      {sector.minimumPeople}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Ideal</p>
                    <p className="text-2xl font-bold text-gray-900 flex items-center gap-1">
                      <UserGroupIcon className="w-5 h-5 text-gray-400" />
                      {sector.idealPeople}
                    </p>
                  </div>
                </div>

                {/* Required Skills */}
                {sector.requiredSkills && sector.requiredSkills.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-medium text-gray-700 mb-2">
                      Habilidades Necessárias:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {sector.requiredSkills.map((skill, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Settings */}
                <div className="text-xs text-gray-500 space-y-1 mb-4">
                  {sector.settings?.allowAutoReplacement && (
                    <p>✓ Substituição automática habilitada</p>
                  )}
                  {sector.settings?.typicalDays &&
                    sector.settings.typicalDays.length > 0 && (
                      <p>
                        Dias típicos: {sector.settings.typicalDays.join(", ")}
                      </p>
                    )}
                  {sector.settings?.typicalTimes &&
                    sector.settings.typicalTimes.length > 0 && (
                      <p>
                        Horários típicos:{" "}
                        {sector.settings.typicalTimes
                          .map((t) => {
                            const labels = {
                              morning: "Manhã",
                              afternoon: "Tarde",
                              evening: "Noite",
                              night: "Madrugada",
                            };
                            return labels[t] || t;
                          })
                          .join(", ")}
                      </p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/sectors/${sector._id}/roles`)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition"
                    title="Gerenciar funções/roles"
                  >
                    <Cog6ToothIcon className="w-4 h-4" />
                    Funções
                  </button>
                  <button
                    onClick={() => navigate(`/sectors/${sector._id}/managers`)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition"
                    title="Gerenciar gerentes do setor"
                  >
                    <ShieldCheckIcon className="w-4 h-4" />
                    Gerentes
                  </button>
                  <button
                    onClick={() => handleEdit(sector)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition"
                  >
                    <PencilIcon className="w-4 h-4" />
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(sector)}
                    className="px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {sectors.length === 0 && (
            <div className="col-span-full text-center py-12">
              <SwatchIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Nenhum setor cadastrado</p>
              <button
                onClick={handleCreate}
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                <PlusIcon className="w-5 h-5" />
                Criar Primeiro Setor
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <SectorModal
          sector={editingSector}
          persons={persons}
          onClose={() => setShowModal(false)}
          onSave={() => {
            setShowModal(false);
            loadSectors();
          }}
        />
      )}
    </div>
  );
}

// Modal Component
function SectorModal({ sector, persons, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: sector?.name || "",
    description: sector?.description || "",
    color: sector?.color || "#3B82F6",
    minimumPeople: sector?.minimumPeople || 1,
    idealPeople: sector?.idealPeople || 2,
    leaderId: sector?.leaderId?._id || "",
    requiredSkills: sector?.requiredSkills || [],
    settings: {
      allowAutoReplacement: sector?.settings?.allowAutoReplacement || false,
      typicalDays: sector?.settings?.typicalDays || [],
      typicalTimes: sector?.settings?.typicalTimes || [],
    },
  });
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState("");

  const daysOfWeek = [
    { value: "sunday", label: "Domingo" },
    { value: "monday", label: "Segunda" },
    { value: "tuesday", label: "Terça" },
    { value: "wednesday", label: "Quarta" },
    { value: "thursday", label: "Quinta" },
    { value: "friday", label: "Sexta" },
    { value: "saturday", label: "Sábado" },
  ];

  const timesOfDay = [
    { value: "morning", label: "Manhã" },
    { value: "afternoon", label: "Tarde" },
    { value: "evening", label: "Noite" },
    { value: "night", label: "Madrugada" },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...formData,
        leaderId: formData.leaderId || undefined,
      };

      if (sector) {
        await updateSector(sector._id, payload);
        alert("Setor atualizado com sucesso");
      } else {
        await createSector(payload);
        alert("Setor criado com sucesso");
      }
      onSave();
    } catch (error) {
      console.error("Erro ao salvar setor:", error);
      alert(error.response?.data?.error || "Erro ao salvar setor");
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (newSkill && !formData.requiredSkills.includes(newSkill)) {
      setFormData({
        ...formData,
        requiredSkills: [...formData.requiredSkills, newSkill],
      });
      setNewSkill("");
    }
  };

  const removeSkill = (skill) => {
    setFormData({
      ...formData,
      requiredSkills: formData.requiredSkills.filter((s) => s !== skill),
    });
  };

  const toggleDay = (day) => {
    const days = formData.settings.typicalDays || [];
    setFormData({
      ...formData,
      settings: {
        ...formData.settings,
        typicalDays: days.includes(day)
          ? days.filter((d) => d !== day)
          : [...days, day],
      },
    });
  };

  const toggleTime = (time) => {
    const times = formData.settings.typicalTimes || [];
    setFormData({
      ...formData,
      settings: {
        ...formData.settings,
        typicalTimes: times.includes(time)
          ? times.filter((t) => t !== time)
          : [...times, time],
      },
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-6">
            {sector ? "Editar Setor" : "Novo Setor"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do Setor *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Ex: Louvor, Kids, Recepção"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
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
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cor *
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                    className="h-10 w-20 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Líder
                </label>
                <select
                  value={formData.leaderId}
                  onChange={(e) =>
                    setFormData({ ...formData, leaderId: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Sem líder</option>
                  {persons.map((person) => (
                    <option key={person._id} value={person._id}>
                      {person.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mínimo de Pessoas *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.minimumPeople}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      minimumPeople: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ideal de Pessoas *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.idealPeople}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      idealPeople: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Required Skills */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Habilidades Necessárias
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addSkill())
                  }
                  placeholder="Digite uma habilidade"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Adicionar
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.requiredSkills.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="ml-1 hover:text-blue-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Settings */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Configurações
              </h3>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="autoReplacement"
                  checked={formData.settings.allowAutoReplacement}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      settings: {
                        ...formData.settings,
                        allowAutoReplacement: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label
                  htmlFor="autoReplacement"
                  className="text-sm text-gray-700"
                >
                  Permitir substituição automática
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dias Típicos
                </label>
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map((day) => (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleDay(day.value)}
                      className={`px-3 py-1 rounded-lg text-sm transition ${
                        formData.settings.typicalDays?.includes(day.value)
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Horários Típicos
                </label>
                <div className="flex flex-wrap gap-2">
                  {timesOfDay.map((time) => (
                    <button
                      key={time.value}
                      type="button"
                      onClick={() => toggleTime(time.value)}
                      className={`px-3 py-1 rounded-lg text-sm transition ${
                        formData.settings.typicalTimes?.includes(time.value)
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {time.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
