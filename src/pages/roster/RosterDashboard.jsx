import { useState, useEffect } from "react";
import { getRostersDashboard } from "../../services/rosterService";
import {
  CalendarIcon,
  UserGroupIcon,
  SwatchIcon,
  ExclamationTriangleIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

// Helper para formatar data sem problemas de timezone
const formatDateOnly = (isoString) => {
  // Pega apenas yyyy-MM-dd da string ISO
  const dateOnly = isoString.substring(0, 10);
  return format(parseISO(dateOnly), "EEEE, dd 'de' MMMM", { locale: ptBR });
};

export default function RosterDashboard() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const data = await getRostersDashboard();
      console.log("Dashboard data:", data); // Debug
      setDashboard(data);
    } catch (error) {
      console.error("Erro ao carregar dashboard:", error);
      alert("Erro ao carregar dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 shadow text-white text-2xl"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Dashboard de Escalas
        </h1>
        <p className="text-gray-600 mt-1">
          Visão geral das escalas e atividades
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="rounded-lg  p-6 bg-gradient-to-br from-blue-400 to-cyan-400 shadow text-white text-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/30 rounded-lg">
              <CalendarIcon className="w-8 h-8" />
            </div>
            <span className="text-4xl font-bold">
              {dashboard?.stats?.totalRostersNext30Days || 0}
            </span>
          </div>
          <p className="text-sm font-medium">Escalas nos próximos 30 dias</p>
        </div>

        <div className="rounded-lg  p-6 text-white bg-gradient-to-br from-cyan-400/40 to-sky-300/80 shadow-md shadow-cyan-100 border border-cyan-200/60">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/30 rounded-lg">
              <UserGroupIcon className="w-8 h-8" />
            </div>
            <span className="text-4xl font-bold">
              {dashboard?.stats?.totalActivePeople || 0}
            </span>
          </div>
          <p className="text-sm font-medium">Pessoas ativas</p>
        </div>

        <div className="rounded-lg p-6 text-white bg-gradient-to-br from-sky-400/60 to-blue-300/60 shadow-md shadow-sky-200 border border-blue-200/50">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/30 rounded-lg">
              <SwatchIcon className="w-8 h-8" />
            </div>
            <span className="text-4xl font-bold">
              {dashboard?.stats?.totalActiveSectors || 0}
            </span>
          </div>
          <p className="text-sm font-medium">Setores ativos</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Rosters */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">
              Próximas Escalas
            </h2>
            <button
              onClick={() => navigate("/rosters/calendar")}
              className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
            >
              Ver calendário
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
            {dashboard?.upcoming?.length > 0 ? (
              dashboard.upcoming.map((roster) => (
                <div
                  key={roster._id}
                  className="px-6 py-4 hover:bg-gray-50 cursor-pointer"
                  onClick={() => navigate(`/rosters/${roster._id}`)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: roster.sectorId?.color }}
                        />
                        <h3 className="font-semibold text-gray-900">
                          {roster.sectorId?.name || "Setor não encontrado"}
                        </h3>
                      </div>
                      <p className="text-sm text-gray-600">
                        {formatDateOnly(roster.date)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {roster.startTime} - {roster.endTime}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex -space-x-2">
                          {roster.assignedPeople
                            ?.slice(0, 3)
                            .map((assignment, index) => (
                              <div
                                key={index}
                                className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-medium border-2 border-white"
                                title={assignment.personId?.name}
                              >
                                {assignment.personId?.name
                                  ?.charAt(0)
                                  .toUpperCase()}
                              </div>
                            ))}
                          {roster.assignedPeople?.length > 3 && (
                            <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center text-xs font-medium border-2 border-white">
                              +{roster.assignedPeople.length - 3}
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-gray-500">
                          {roster.assignedPeople?.length || 0} pessoas
                        </span>
                      </div>
                    </div>
                    {roster.status === "scheduled" && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Agendada
                      </span>
                    )}
                    {roster.status === "completed" && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Concluída
                      </span>
                    )}
                    {roster.status === "cancelled" && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Cancelada
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-12 text-center text-gray-500">
                <CalendarIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p>Nenhuma escala próxima</p>
              </div>
            )}
          </div>
        </div>

        {/* Understaffed Rosters */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <ExclamationTriangleIcon className="w-5 h-5 text-orange-500" />
              <h2 className="text-xl font-bold text-gray-900">
                Escalas Incompletas
              </h2>
            </div>
            <button
              onClick={() => navigate("/rosters/assignment")}
              className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
            >
              Atribuir pessoas
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
            {dashboard?.understaffed?.length > 0 ? (
              dashboard.understaffed.map((roster) => (
                <div
                  key={roster._id}
                  className="px-6 py-4 hover:bg-gray-50 cursor-pointer"
                  onClick={() => navigate(`/rosters/${roster._id}`)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: roster.sectorId?.color }}
                        />
                        <h3 className="font-semibold text-gray-900">
                          {roster.sectorId?.name || "Setor não encontrado"}
                        </h3>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          Faltam{" "}
                          {roster.sectorId?.minimumPeople -
                            (roster.assignedPeople?.length || 0)}{" "}
                          pessoas
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {formatDateOnly(roster.date)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {roster.startTime} - {roster.endTime}
                      </p>
                      <div className="mt-2">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-orange-500 h-2 rounded-full transition-all"
                              style={{
                                width: `${Math.min(100, ((roster.assignedPeople?.length || 0) / roster.sectorId?.minimumPeople) * 100)}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs text-gray-600">
                            {roster.assignedPeople?.length || 0}/
                            {roster.sectorId?.minimumPeople}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-12 text-center text-gray-500">
                <UserGroupIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p>Todas as escalas estão completas! 🎉</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <button
          onClick={() => navigate("/rosters/assignment")}
          className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition text-left"
        >
          <CalendarIcon className="w-8 h-8 text-blue-600 mb-3" />
          <h3 className="font-semibold text-gray-900 mb-1">Nova Escala</h3>
          <p className="text-sm text-gray-600">Criar e atribuir pessoas</p>
        </button>

        <button
          onClick={() => navigate("/rosters/persons")}
          className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition text-left"
        >
          <UserGroupIcon className="w-8 h-8 text-green-600 mb-3" />
          <h3 className="font-semibold text-gray-900 mb-1">Pessoas</h3>
          <p className="text-sm text-gray-600">Gerenciar cadastro</p>
        </button>

        <button
          onClick={() => navigate("/rosters/sectors")}
          className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition text-left"
        >
          <SwatchIcon className="w-8 h-8 text-purple-600 mb-3" />
          <h3 className="font-semibold text-gray-900 mb-1">Setores</h3>
          <p className="text-sm text-gray-600">Gerenciar ministérios</p>
        </button>

        <button
          onClick={() => navigate("/my-managed-sectors")}
          className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition text-left"
        >
          <ShieldCheckIcon className="w-8 h-8 text-orange-600 mb-3" />
          <h3 className="font-semibold text-gray-900 mb-1">Meus Setores</h3>
          <p className="text-sm text-gray-600">Setores que gerencio</p>
        </button>

        <button
          onClick={() => navigate("/rosters/reports")}
          className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition text-left"
        >
          <CalendarIcon className="w-8 h-8 text-indigo-600 mb-3" />
          <h3 className="font-semibold text-gray-900 mb-1">Relatórios</h3>
          <p className="text-sm text-gray-600">Participação e cobertura</p>
        </button>
      </div>
    </div>
  );
}
