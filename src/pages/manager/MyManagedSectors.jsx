import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { getMyManagedSectors } from "../../services/managerService";
import {
  BuildingOfficeIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  CalendarIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";

export default function MyManagedSectors() {
  const navigate = useNavigate();

  const [sectors, setSectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadMySectors();
  }, []);

  const loadMySectors = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getMyManagedSectors();
      setSectors(data);
    } catch (err) {
      console.error("Erro ao carregar setores:", err);
      setError("Erro ao carregar seus setores. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <ShieldCheckIcon className="h-10 w-10 text-blue-600" />
              Meus Setores Gerenciados
            </h1>
            <p className="text-gray-600 mt-2">
              Setores onde você tem permissão de gerenciamento
            </p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
          {error}
        </div>
      )}

      {/* Sectors Grid */}
      {sectors.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow-md">
          <BuildingOfficeIcon className="h-20 w-20 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            Nenhum Setor Atribuído
          </h2>
          <p className="text-gray-500">
            Você ainda não foi designado como gerente de nenhum setor.
          </p>
          <p className="text-gray-400 text-sm mt-2">
            Entre em contato com o administrador para solicitar acesso.
          </p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total de Setores</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {sectors.length}
                  </p>
                </div>
                <BuildingOfficeIcon className="h-12 w-12 text-blue-600" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Setores Ativos</p>
                  <p className="text-3xl font-bold text-green-600 mt-1">
                    {sectors.filter((s) => s.status === "active").length}
                  </p>
                </div>
                <ShieldCheckIcon className="h-12 w-12 text-green-600" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Meu Papel</p>
                  <p className="text-lg font-bold text-blue-600 mt-1">
                    Gerente
                  </p>
                </div>
                <UsersIcon className="h-12 w-12 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Sectors List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sectors.map((sector) => (
              <div
                key={sector._id}
                className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-200 overflow-hidden border-l-4"
                style={{ borderLeftColor: sector.color || "#3B82F6" }}
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {sector.name}
                      </h3>
                      {sector.description && (
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {sector.description}
                        </p>
                      )}
                    </div>
                    {sector.status === "active" ? (
                      <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">
                        Ativo
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 rounded-full">
                        Inativo
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="space-y-2 mb-4">
                    {sector.leaderId && (
                      <div className="flex items-center text-sm text-gray-600">
                        <UsersIcon className="h-4 w-4 mr-2" />
                        Líder: {sector.leaderId.name}
                      </div>
                    )}

                    <div className="flex items-center text-sm text-gray-600">
                      <UsersIcon className="h-4 w-4 mr-2" />
                      Mínimo: {sector.minimumPeople} | Ideal:{" "}
                      {sector.idealPeople}
                    </div>

                    {sector.requiredSkills?.length > 0 && (
                      <div className="flex items-start text-sm text-gray-600">
                        <ClipboardDocumentListIcon className="h-4 w-4 mr-2 mt-0.5" />
                        <div className="flex flex-wrap gap-1">
                          {sector.requiredSkills.slice(0, 3).map((skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs"
                            >
                              {skill}
                            </span>
                          ))}
                          {sector.requiredSkills.length > 3 && (
                            <span className="text-xs text-gray-500">
                              +{sector.requiredSkills.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/sectors/${sector._id}`)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
                    >
                      Ver Detalhes
                      <ArrowRightIcon className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => navigate(`/sectors/${sector._id}/roles`)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      title="Ver Funções"
                    >
                      <ClipboardDocumentListIcon className="h-5 w-5" />
                    </button>

                    <button
                      onClick={() => navigate(`/sectors/${sector._id}/rosters`)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      title="Ver Escalas"
                    >
                      <CalendarIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Info Box */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-3 text-lg">
          📋 Suas Permissões como Gerente
        </h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-semibold mb-2">Você pode:</h4>
            <ul className="space-y-1">
              <li>✅ Ver detalhes do setor</li>
              <li>✅ Criar e editar escalas</li>
              <li>✅ Gerenciar voluntários nas escalas</li>
              <li>✅ Configurar funções (roles)</li>
              <li>✅ Editar checklists de funções</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Você não pode:</h4>
            <ul className="space-y-1">
              <li>❌ Excluir o setor</li>
              <li>❌ Adicionar/remover gerentes</li>
              <li>❌ Acessar outros setores</li>
              <li>❌ Gerenciar configurações globais</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
