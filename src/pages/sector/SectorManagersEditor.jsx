import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  getSectorManagers,
  addManagerToSector,
  removeManagerFromSector,
} from "../../services/managerService";
import { adminListMyUsers } from "../../services/apiService";
import { getSectorById } from "../../services/rosterService";
import {
  UserPlusIcon,
  TrashIcon,
  ArrowLeftIcon,
  EnvelopeIcon,
  UserIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";

export default function SectorManagersEditor() {
  const { id: sectorId } = useParams();
  const navigate = useNavigate();

  const [sector, setSector] = useState(null);
  const [managers, setManagers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    loadData();
  }, [sectorId]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [sectorData, managersData, usersData] = await Promise.all([
        getSectorById(sectorId),
        getSectorManagers(sectorId),
        adminListMyUsers(),
      ]);

      setSector(sectorData.sector);
      setManagers(managersData);
      setAllUsers(usersData);
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
      setError("Erro ao carregar dados. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddManager = async () => {
    if (!selectedUserId) {
      setError("Selecione um usuário");
      return;
    }

    try {
      setError(null);
      setSuccess(null);

      await addManagerToSector(sectorId, selectedUserId);

      setSuccess("Gerente adicionado com sucesso!");
      setSelectedUserId("");
      await loadData();

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Erro ao adicionar manager:", err);
      setError(err.response?.data?.message || "Erro ao adicionar gerente");
    }
  };

  const handleRemoveManager = async (userId) => {
    if (!confirm("Tem certeza que deseja remover este gerente?")) {
      return;
    }

    try {
      setError(null);
      setSuccess(null);

      await removeManagerFromSector(sectorId, userId);

      setSuccess("Gerente removido com sucesso!");
      await loadData();

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Erro ao remover manager:", err);
      setError(err.response?.data?.message || "Erro ao remover gerente");
    }
  };

  // Filtra usuários que ainda não são managers
  const availableUsers = allUsers.filter(
    (user) => !managers.some((m) => m._id === user._id),
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(`/sectors/${sectorId}`)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Voltar para o Setor
        </button>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Gerenciar Gerentes
            </h1>
            <p className="text-gray-600 mt-1">
              Setor: <span className="font-semibold">{sector?.name}</span>
            </p>
          </div>
          <ShieldCheckIcon className="h-12 w-12 text-blue-600" />
        </div>
      </div>

      {/* Mensagens */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
          {success}
        </div>
      )}

      {/* Adicionar Manager */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <UserPlusIcon className="h-6 w-6 mr-2 text-blue-600" />
          Adicionar Gerente
        </h2>

        <div className="flex gap-4">
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione um usuário...</option>
            {availableUsers.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name} - {user.email} ({user.role})
              </option>
            ))}
          </select>

          <button
            onClick={handleAddManager}
            disabled={!selectedUserId}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
          >
            Adicionar
          </button>
        </div>

        {availableUsers.length === 0 && (
          <p className="text-gray-500 text-sm mt-2">
            Todos os usuários já são gerentes deste setor
          </p>
        )}
      </div>

      {/* Lista de Managers */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center justify-between">
          <span className="flex items-center">
            <ShieldCheckIcon className="h-6 w-6 mr-2 text-blue-600" />
            Gerentes Atuais
          </span>
          <span className="text-sm font-normal text-gray-500">
            {managers.length} {managers.length === 1 ? "gerente" : "gerentes"}
          </span>
        </h2>

        {managers.length === 0 ? (
          <div className="text-center py-12">
            <UserIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              Nenhum gerente atribuído a este setor
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Adicione gerentes usando o formulário acima
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {managers.map((manager) => (
              <div
                key={manager._id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <UserIcon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {manager.name}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <EnvelopeIcon className="h-4 w-4" />
                      {manager.email}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleRemoveManager(manager._id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remover gerente"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">
          ℹ️ Sobre Gerentes de Setor
        </h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Gerentes podem gerenciar escalas e voluntários do setor</li>
          <li>• Gerentes têm permissões limitadas ao seu setor</li>
          <li>• Administradores têm acesso total a todos os setores</li>
        </ul>
      </div>
    </div>
  );
}
