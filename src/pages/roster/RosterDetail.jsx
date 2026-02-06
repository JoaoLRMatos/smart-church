import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getRosterById,
  deleteRoster,
  replacePersonInRoster,
} from "../../services/rosterService";
import {
  CalendarIcon,
  ClockIcon,
  UserGroupIcon,
  PencilIcon,
  TrashIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import RosterChecklistProgress from "../../components/RosterChecklistProgress";

// Helper para formatar data sem problemas de timezone
const formatDateOnly = (
  isoString,
  formatStr = "EEEE, dd 'de' MMMM 'de' yyyy",
) => {
  const dateOnly = isoString.substring(0, 10);
  return format(parseISO(dateOnly), formatStr, { locale: ptBR });
};

export default function RosterDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [roster, setRoster] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState(null);

  useEffect(() => {
    loadRoster();
  }, [id]);

  const loadRoster = async () => {
    setLoading(true);
    try {
      const data = await getRosterById(id);
      setRoster(data.roster);
    } catch (error) {
      console.error("Erro ao carregar escala:", error);
      alert("Erro ao carregar escala");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Deseja realmente cancelar esta escala?")) return;

    try {
      await deleteRoster(id);
      alert("Escala cancelada com sucesso");
      navigate("/rosters");
    } catch (error) {
      console.error("Erro ao cancelar escala:", error);
      alert("Erro ao cancelar escala");
    }
  };

  const handleReplace = (person) => {
    setSelectedPerson(person);
    setShowReplaceModal(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!roster) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-600">Escala não encontrada</p>
          <button
            onClick={() => navigate("/rosters")}
            className="mt-4 text-blue-600 hover:text-blue-700"
          >
            Voltar para escalas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/rosters")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Voltar
        </button>

        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-6 h-6 rounded-full"
                style={{ backgroundColor: roster.sectorId?.color }}
              />
              <h1 className="text-3xl font-bold text-gray-900">
                {roster.sectorId?.name || "Setor não encontrado"}
              </h1>
            </div>
            <p className="text-gray-600">{formatDateOnly(roster.date)}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/rosters/assignment/${id}`)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <PencilIcon className="w-5 h-5" />
              Editar
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              <TrashIcon className="w-5 h-5" />
              Cancelar
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <div className="lg:col-span-1 space-y-6">
          {/* Status Card */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Status</h2>
            <div className="space-y-3">
              <div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    roster.status === "scheduled"
                      ? "bg-green-100 text-green-800"
                      : roster.status === "completed"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-red-100 text-red-800"
                  }`}
                >
                  {roster.status === "scheduled"
                    ? "Agendada"
                    : roster.status === "completed"
                      ? "Concluída"
                      : "Cancelada"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <ClockIcon className="w-5 h-5" />
                <span>
                  {roster.startTime} - {roster.endTime}
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <UserGroupIcon className="w-5 h-5" />
                <span>
                  {roster.assignedPeople?.length || 0} pessoas atribuídas
                </span>
              </div>
            </div>
          </div>

          {/* Coverage Card */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Cobertura</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Mínimo necessário:</span>
                <span className="font-medium">
                  {roster.sectorId?.minimumPeople}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Ideal:</span>
                <span className="font-medium">
                  {roster.sectorId?.idealPeople}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Atual:</span>
                <span
                  className={`font-medium ${
                    roster.assignedPeople?.length <
                    roster.sectorId?.minimumPeople
                      ? "text-orange-600"
                      : roster.assignedPeople?.length >=
                          roster.sectorId?.idealPeople
                        ? "text-green-600"
                        : "text-gray-900"
                  }`}
                >
                  {roster.assignedPeople?.length || 0}
                </span>
              </div>
              <div className="pt-2">
                <div className="flex-1 bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      roster.assignedPeople?.length <
                      roster.sectorId?.minimumPeople
                        ? "bg-orange-500"
                        : roster.assignedPeople?.length >=
                            roster.sectorId?.idealPeople
                          ? "bg-green-500"
                          : "bg-blue-500"
                    }`}
                    style={{
                      width: `${Math.min(100, ((roster.assignedPeople?.length || 0) / roster.sectorId?.idealPeople) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Notes Card */}
          {roster.notes && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-2">
                Observações
              </h2>
              <p className="text-gray-600 text-sm whitespace-pre-wrap">
                {roster.notes}
              </p>
            </div>
          )}
        </div>

        {/* Right Column - People */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Pessoas Atribuídas
            </h2>

            {roster.assignedPeople && roster.assignedPeople.length > 0 ? (
              <div className="space-y-3">
                {roster.assignedPeople.map((assignment) => (
                  <div
                    key={assignment.personId._id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-blue-500 text-white flex items-center justify-center text-xl font-semibold">
                        {assignment.personId.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {assignment.personId.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {assignment.personId.email}
                        </p>
                        <p className="text-sm text-gray-500">
                          {assignment.personId.phone}
                        </p>
                        {assignment.personId.skills &&
                          assignment.personId.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {assignment.personId.skills.map(
                                (skill, index) => (
                                  <span
                                    key={index}
                                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                                  >
                                    {skill}
                                  </span>
                                ),
                              )}
                            </div>
                          )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleReplace(assignment.personId)}
                      className="flex items-center gap-2 px-3 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                    >
                      <ArrowPathIcon className="w-5 h-5" />
                      Substituir
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <UserGroupIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p>Nenhuma pessoa atribuída ainda</p>
                <button
                  onClick={() => navigate(`/rosters/assignment/${id}`)}
                  className="mt-4 text-blue-600 hover:text-blue-700"
                >
                  Atribuir pessoas agora
                </button>
              </div>
            )}

            {/* Replacement History */}
            {roster.replacementHistory &&
              roster.replacementHistory.length > 0 && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Histórico de Substituições
                  </h3>
                  <div className="space-y-2">
                    {roster.replacementHistory.map((replacement, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 text-sm text-gray-600"
                      >
                        <span>
                          {replacement.originalPersonId?.name ||
                            "Pessoa removida"}
                        </span>
                        <ArrowPathIcon className="w-4 h-4" />
                        <span>
                          {replacement.replacementPersonId?.name || "Ninguém"}
                        </span>
                        <span className="text-gray-400">
                          (
                          {format(
                            parseISO(replacement.replacedAt),
                            "dd/MM/yyyy HH:mm",
                          )}
                          )
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>

          {/* Checklist Progress */}
          <div className="mt-6">
            <RosterChecklistProgress rosterId={id} />
          </div>
        </div>
      </div>

      {/* Replace Modal */}
      {showReplaceModal && selectedPerson && (
        <ReplaceModal
          rosterId={id}
          person={selectedPerson}
          onClose={() => {
            setShowReplaceModal(false);
            setSelectedPerson(null);
          }}
          onSuccess={() => {
            setShowReplaceModal(false);
            setSelectedPerson(null);
            loadRoster();
          }}
        />
      )}
    </div>
  );
}

// Replace Modal Component
function ReplaceModal({ rosterId, person, onClose, onSuccess }) {
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await replacePersonInRoster(rosterId, {
        originalPersonId: person._id,
        reason,
      });
      alert("Solicitação de substituição criada com sucesso");
      onSuccess();
    } catch (error) {
      console.error("Erro ao criar substituição:", error);
      alert(error.response?.data?.error || "Erro ao criar substituição");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Solicitar Substituição
        </h2>

        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">Pessoa a ser substituída:</p>
          <p className="font-medium text-gray-900">{person.name}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Motivo da Substituição *
            </label>
            <textarea
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Ex: Viagem, doença, compromisso pessoal..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex justify-end gap-3">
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
              {saving ? "Criando..." : "Criar Solicitação"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
