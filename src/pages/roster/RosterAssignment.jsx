import { useState, useEffect } from "react";
import {
  getSectors,
  createRoster,
  updateRoster,
  getRosterById,
  getAvailablePeople,
  assignPersonToRoster,
  removePersonFromRoster,
  checkConflicts,
  getRolesBySector,
} from "../../services/rosterService";
import { useParams, useNavigate } from "react-router-dom";
import {
  PlusIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import { format } from "date-fns";

export default function RosterAssignment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sectors, setSectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    sectorId: "",
    date: "",
    startTime: "09:00",
    endTime: "11:00",
    notes: "",
  });

  const [roster, setRoster] = useState(null);
  const [availablePeople, setAvailablePeople] = useState([]);
  const [assignedPeople, setAssignedPeople] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [preSelectedPeople, setPreSelectedPeople] = useState([]); // Pessoas selecionadas antes de criar
  const [roles, setRoles] = useState([]); // Roles do setor
  const [selectedRoles, setSelectedRoles] = useState({}); // { personId: roleId }
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [currentPersonForRole, setCurrentPersonForRole] = useState(null);

  useEffect(() => {
    loadSectors();
    if (id) {
      loadRoster();
    }
  }, [id]);

  useEffect(() => {
    if (
      formData.sectorId &&
      formData.date &&
      formData.startTime &&
      formData.endTime
    ) {
      loadAvailablePeople();
      checkForConflicts();
      loadRoles();
    }
  }, [formData.sectorId, formData.date, formData.startTime, formData.endTime]);

  const loadSectors = async () => {
    try {
      const data = await getSectors({ status: "active" });
      setSectors(data.sectors || []);
    } catch (error) {
      console.error("Erro ao carregar setores:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadRoster = async () => {
    try {
      const data = await getRosterById(id);
      setRoster(data.roster);
      setFormData({
        sectorId: data.roster.sectorId._id,
        date: data.roster.date.substring(0, 10), // Pega apenas yyyy-MM-dd
        startTime: data.roster.startTime,
        endTime: data.roster.endTime,
        notes: data.roster.notes || "",
      });
      setAssignedPeople(data.roster.assignedPeople || []);
    } catch (error) {
      console.error("Erro ao carregar escala:", error);
      alert("Erro ao carregar escala");
    }
  };

  const loadAvailablePeople = async () => {
    try {
      const data = await getAvailablePeople({
        sectorId: formData.sectorId,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        excludeRosterId: id,
      });
      setAvailablePeople(data.availablePeople || []);
    } catch (error) {
      console.error("Erro ao carregar pessoas disponíveis:", error);
    }
  };

  const loadRoles = async () => {
    if (!formData.sectorId) return;
    try {
      const data = await getRolesBySector(formData.sectorId);
      setRoles(data.roles || []);
    } catch (error) {
      console.error("Erro ao carregar roles:", error);
    }
  };

  const checkForConflicts = async () => {
    if (
      !id ||
      !formData.sectorId ||
      !formData.date ||
      !formData.startTime ||
      !formData.endTime
    ) {
      setConflicts([]);
      return;
    }

    try {
      const data = await checkConflicts({
        rosterId: id,
        sectorId: formData.sectorId,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
      });
      setConflicts(data.conflicts || []);
    } catch (error) {
      console.error("Erro ao verificar conflitos:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (id) {
        // Update existing roster
        await updateRoster(id, formData);
        alert("Escala atualizada com sucesso");
        await loadRoster();
      } else {
        // Create new roster with pre-selected people
        const result = await createRoster(formData);
        const rosterId = result._id || result.roster?._id;

        if (!rosterId) {
          console.error("Roster ID not found in response:", result);
          throw new Error("Erro ao criar escala");
        }

        // Se tem pessoas pré-selecionadas, atribui todas
        if (preSelectedPeople.length > 0) {
          for (const personId of preSelectedPeople) {
            try {
              const roleId = selectedRoles[personId];
              await assignPersonToRoster(rosterId, {
                personId,
                roleId: roleId || undefined,
              });
            } catch (err) {
              console.error(`Erro ao atribuir pessoa ${personId}:`, err);
            }
          }
          alert(
            `Escala criada com ${preSelectedPeople.length} pessoa(s) atribuída(s)!`,
          );
        } else {
          alert("Escala criada! Agora você pode atribuir pessoas.");
        }

        navigate(`/rosters/assignment/${rosterId}`, { replace: true });
        return;
      }
    } catch (error) {
      console.error("Erro ao salvar escala:", error);
      alert(error.response?.data?.error || "Erro ao salvar escala");
    } finally {
      setSaving(false);
    }
  };

  const handleAssignPerson = async (personId) => {
    if (!id) {
      // Se ainda não criou a escala, adiciona à lista de pré-selecionados
      if (preSelectedPeople.includes(personId)) {
        setPreSelectedPeople(preSelectedPeople.filter((p) => p !== personId));
        // Remove também a role selecionada
        const newSelectedRoles = { ...selectedRoles };
        delete newSelectedRoles[personId];
        setSelectedRoles(newSelectedRoles);
      } else {
        // Se tem roles, mostra modal para selecionar
        if (roles.length > 0) {
          setCurrentPersonForRole(personId);
          setShowRoleModal(true);
        } else {
          // Sem roles, adiciona diretamente
          setPreSelectedPeople([...preSelectedPeople, personId]);
        }
      }
      return;
    }

    // Se editando, mostra modal se tem roles
    if (roles.length > 0) {
      setCurrentPersonForRole(personId);
      setShowRoleModal(true);
    } else {
      // Sem roles, atribui diretamente
      try {
        await assignPersonToRoster(id, { personId });
        await loadRoster();
        await loadAvailablePeople();
        await checkForConflicts();
      } catch (error) {
        console.error("Erro ao atribuir pessoa:", error);
        alert(error.response?.data?.error || "Erro ao atribuir pessoa");
      }
    }
  };

  const handleRoleSelected = async (roleId) => {
    if (!currentPersonForRole) return;

    if (!id) {
      // Modo criação: salva a role e adiciona pessoa à lista
      setSelectedRoles({ ...selectedRoles, [currentPersonForRole]: roleId });
      setPreSelectedPeople([...preSelectedPeople, currentPersonForRole]);
    } else {
      // Modo edição: atribui com roleId
      try {
        await assignPersonToRoster(id, {
          personId: currentPersonForRole,
          roleId: roleId || undefined,
        });
        await loadRoster();
        await loadAvailablePeople();
        await checkForConflicts();
      } catch (error) {
        console.error("Erro ao atribuir pessoa:", error);
        alert(error.response?.data?.error || "Erro ao atribuir pessoa");
      }
    }

    setShowRoleModal(false);
    setCurrentPersonForRole(null);
  };

  const handleRemovePerson = async (personId) => {
    if (!confirm("Deseja realmente remover esta pessoa da escala?")) return;

    try {
      await removePersonFromRoster(id, personId);
      await loadRoster();
      await loadAvailablePeople();
      await checkForConflicts();
    } catch (error) {
      console.error("Erro ao remover pessoa:", error);
      alert(error.response?.data?.error || "Erro ao remover pessoa");
    }
  };

  const selectedSector = sectors.find((s) => s._id === formData.sectorId);

  // Conta pessoas atribuídas ou pré-selecionadas
  const totalPeople = id ? assignedPeople.length : preSelectedPeople.length;
  const isUnderstaffed =
    selectedSector && totalPeople < selectedSector.minimumPeople;
  const isIdeal = selectedSector && totalPeople >= selectedSector.idealPeople;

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
        <h1 className="text-3xl font-bold text-gray-900">
          {id ? "Editar Escala" : "Nova Escala"}
        </h1>
        <p className="text-gray-600 mt-1">
          {id
            ? "Modifique as informações e atribua pessoas"
            : "Preencha os dados e selecione pessoas para criar a escala"}
        </p>

        {!id && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              💡 <strong>Novo fluxo:</strong> Você pode selecionar pessoas antes
              de criar a escala! Elas serão automaticamente atribuídas.
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Informações da Escala
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Sector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Setor *
                </label>
                <select
                  required
                  value={formData.sectorId}
                  onChange={(e) =>
                    setFormData({ ...formData, sectorId: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione um setor</option>
                  {sectors.map((sector) => (
                    <option key={sector._id} value={sector._id}>
                      {sector.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Time Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hora Início *
                  </label>
                  <input
                    type="time"
                    required
                    value={formData.startTime}
                    onChange={(e) =>
                      setFormData({ ...formData, startTime: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hora Fim *
                  </label>
                  <input
                    type="time"
                    required
                    value={formData.endTime}
                    onChange={(e) =>
                      setFormData({ ...formData, endTime: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Observações
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saving}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition ${
                  !id && preSelectedPeople.length > 0
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                } disabled:opacity-50`}
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Salvando...</span>
                  </>
                ) : id ? (
                  "Atualizar Escala"
                ) : preSelectedPeople.length > 0 ? (
                  <>
                    <CheckCircleIcon className="w-5 h-5" />
                    <span>
                      Criar com {preSelectedPeople.length} pessoa
                      {preSelectedPeople.length !== 1 ? "s" : ""}
                    </span>
                  </>
                ) : (
                  "Criar Escala"
                )}
              </button>

              {!id && preSelectedPeople.length > 0 && (
                <p className="text-xs text-center text-green-700 -mt-2">
                  ✓ Pessoas serão automaticamente atribuídas
                </p>
              )}
            </form>

            {/* Sector Info */}
            {selectedSector && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  Informações do Setor
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Mínimo:</span>
                    <span className="font-medium">
                      {selectedSector.minimumPeople} pessoas
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ideal:</span>
                    <span className="font-medium">
                      {selectedSector.idealPeople} pessoas
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Atribuídas:</span>
                    <span
                      className={`font-medium ${isUnderstaffed ? "text-orange-600" : isIdeal ? "text-green-600" : "text-gray-900"}`}
                    >
                      {totalPeople} pessoas
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                {selectedSector && (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Progresso</span>
                      <span>
                        {Math.round(
                          (totalPeople / selectedSector.idealPeople) * 100,
                        )}
                        %
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          isIdeal
                            ? "bg-green-500"
                            : isUnderstaffed
                              ? "bg-orange-500"
                              : "bg-blue-500"
                        }`}
                        style={{
                          width: `${Math.min((totalPeople / selectedSector.idealPeople) * 100, 100)}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Conflicts Warning */}
            {conflicts.length > 0 && (
              <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <ExclamationTriangleIcon className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-orange-800">
                      Conflito de horário
                    </p>
                    <p className="text-xs text-orange-600 mt-1">
                      Já existe outra escala neste horário
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - People Assignment */}
        <div className="lg:col-span-2 space-y-6">
          {/* Assigned People */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Pessoas Atribuídas
                </h2>
                <p className="text-sm text-gray-600">
                  {totalPeople} de {selectedSector?.minimumPeople || 0} (mínimo)
                </p>
              </div>
              {selectedSector && (
                <div className="text-right">
                  {isUnderstaffed && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                      <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
                      Incompleta
                    </span>
                  )}
                  {isIdeal && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                      <CheckCircleIcon className="w-4 h-4 mr-1" />
                      Ideal
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Role Status Summary */}
            {roles.length > 0 && id && assignedPeople.length > 0 && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-2">
                  Status por Função:
                </p>
                <div className="space-y-1.5">
                  {roles.map((role) => {
                    const count = assignedPeople.filter(
                      (a) => a.roleId?._id === role._id,
                    ).length;
                    const isFull = count >= role.maxAllowed;
                    const needsMore = count < role.minRequired;

                    return (
                      <div
                        key={role._id}
                        className="flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: role.color }}
                          ></div>
                          <span className="font-medium text-gray-900">
                            {role.name}
                          </span>
                        </div>
                        <span
                          className={`font-medium ${
                            isFull
                              ? "text-green-600"
                              : needsMore
                                ? "text-orange-600"
                                : "text-gray-700"
                          }`}
                        >
                          {count}/{role.maxAllowed}
                          {needsMore && ` (min: ${role.minRequired})`}
                          {isFull && " ✓"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {id ? (
              // Modo edição: mostra pessoas já atribuídas
              assignedPeople.length > 0 ? (
                <div className="space-y-2">
                  {assignedPeople.map((assignment) => (
                    <div
                      key={assignment.personId._id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
                          {assignment.personId.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {assignment.personId.name}
                          </p>
                          <div className="flex items-center gap-2">
                            <p className="text-sm text-gray-600">
                              {assignment.personId.email}
                            </p>
                            {assignment.roleId && (
                              <span
                                className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
                                style={{
                                  backgroundColor:
                                    assignment.roleId.color || "#6B7280",
                                }}
                              >
                                {assignment.roleId.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          handleRemovePerson(assignment.personId._id)
                        }
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <XMarkIcon className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <UserGroupIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  <p>Nenhuma pessoa atribuída ainda</p>
                  <p className="text-sm mt-1">
                    Selecione pessoas disponíveis abaixo
                  </p>
                </div>
              )
            ) : // Modo criação: mostra pessoas pré-selecionadas
            preSelectedPeople.length > 0 ? (
              <div className="space-y-2">
                {preSelectedPeople.map((personId) => {
                  const person = availablePeople.find(
                    (p) => p._id === personId,
                  );
                  if (!person) return null;
                  return (
                    <div
                      key={person._id}
                      className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
                          {person.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {person.name}
                          </p>
                          <div className="flex items-center gap-2">
                            <p className="text-sm text-gray-600">
                              {person.email}
                            </p>
                            {selectedRoles[person._id] && (
                              <span
                                className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
                                style={{
                                  backgroundColor:
                                    roles.find(
                                      (r) =>
                                        r._id === selectedRoles[person._id],
                                    )?.color || "#6B7280",
                                }}
                              >
                                {
                                  roles.find(
                                    (r) => r._id === selectedRoles[person._id],
                                  )?.name
                                }
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleAssignPerson(person._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <XMarkIcon className="w-5 h-5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <UserGroupIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p>Nenhuma pessoa selecionada ainda</p>
                <p className="text-sm mt-1">
                  Selecione pessoas disponíveis abaixo para criar a escala
                </p>
              </div>
            )}
          </div>

          {/* Available People */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Pessoas Disponíveis
            </h2>

            {availablePeople.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {availablePeople.map((person) => {
                  const isSelected = id
                    ? assignedPeople.some((a) => a.personId._id === person._id)
                    : preSelectedPeople.includes(person._id);

                  return (
                    <button
                      key={person._id}
                      onClick={() => handleAssignPerson(person._id)}
                      disabled={id && isSelected}
                      className={`flex items-center justify-between p-3 border rounded-lg transition text-left ${
                        isSelected
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-blue-400 hover:bg-blue-50"
                      } ${id && isSelected ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                            isSelected
                              ? "bg-blue-500 text-white"
                              : "bg-gray-200 text-gray-700"
                          }`}
                        >
                          {person.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {person.name}
                          </p>
                          {person.skills && person.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {person.skills.slice(0, 2).map((skill, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      {isSelected ? (
                        <CheckCircleIcon className="w-5 h-5 text-blue-600" />
                      ) : (
                        <PlusIcon className="w-5 h-5 text-blue-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <UserGroupIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p>Nenhuma pessoa disponível para este horário</p>
                <p className="text-sm mt-1">
                  {!formData.sectorId ||
                  !formData.date ||
                  !formData.startTime ||
                  !formData.endTime
                    ? "Preencha todos os campos acima"
                    : "Todas as pessoas disponíveis já foram atribuídas"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Seleção de Role */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                Selecione a Função
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Escolha qual função esta pessoa vai desempenhar
              </p>
            </div>

            <div className="p-6 space-y-2 max-h-96 overflow-y-auto">
              {/* Opção "Sem role específico" */}
              <button
                onClick={() => handleRoleSelected(null)}
                className="w-full flex items-center justify-between p-3 border-2 border-gray-200 rounded-lg hover:border-gray-400 hover:bg-gray-50 transition text-left"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: "#6B7280" }}
                  ></div>
                  <div>
                    <p className="font-medium text-gray-900">
                      Sem função específica
                    </p>
                    <p className="text-xs text-gray-600">Voluntário geral</p>
                  </div>
                </div>
              </button>

              {/* Roles disponíveis */}
              {roles.map((role) => (
                <button
                  key={role._id}
                  onClick={() => handleRoleSelected(role._id)}
                  className="w-full flex items-center justify-between p-3 border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition text-left"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: role.color }}
                    ></div>
                    <div>
                      <p className="font-medium text-gray-900">{role.name}</p>
                      {role.description && (
                        <p className="text-xs text-gray-600">
                          {role.description}
                        </p>
                      )}
                      <div className="flex gap-2 mt-1 text-xs text-gray-500">
                        <span>Min: {role.minRequired}</span>
                        <span>•</span>
                        <span>Máx: {role.maxAllowed}</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-6 border-t border-gray-200 flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setCurrentPersonForRole(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
