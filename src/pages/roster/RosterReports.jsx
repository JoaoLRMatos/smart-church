import { useState, useEffect } from "react";
import {
  getParticipationReport,
  getSectorCoverageReport,
  exportParticipationReport,
  exportSectorCoverageReport,
  getPersons,
  getSectors,
} from "../../services/rosterService";
import {
  ArrowDownTrayIcon,
  UserGroupIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function RosterReports() {
  const [activeTab, setActiveTab] = useState("participation");
  const [loading, setLoading] = useState(false);
  const [persons, setPersons] = useState([]);
  const [sectors, setSectors] = useState([]);

  // Participation Report State
  const [participationFilters, setParticipationFilters] = useState({
    personId: "",
    startDate: "",
    endDate: "",
  });
  const [participationReport, setParticipationReport] = useState(null);

  // Coverage Report State
  const [coverageFilters, setCoverageFilters] = useState({
    sectorId: "",
    startDate: "",
    endDate: "",
  });
  const [coverageReport, setCoverageReport] = useState(null);

  useEffect(() => {
    loadPersons();
    loadSectors();
  }, []);

  const loadPersons = async () => {
    try {
      const data = await getPersons({ status: "active", limit: 500 });
      setPersons(data.persons || []);
    } catch (error) {
      console.error("Erro ao carregar pessoas:", error);
    }
  };

  const loadSectors = async () => {
    try {
      const data = await getSectors({ status: "active" });
      setSectors(data.sectors || []);
    } catch (error) {
      console.error("Erro ao carregar setores:", error);
    }
  };

  const handleGenerateParticipationReport = async () => {
    if (
      !participationFilters.personId ||
      !participationFilters.startDate ||
      !participationFilters.endDate
    ) {
      alert("Preencha todos os campos");
      return;
    }

    setLoading(true);
    try {
      const data = await getParticipationReport(participationFilters);
      setParticipationReport(data);
    } catch (error) {
      console.error("Erro ao gerar relatório:", error);
      alert("Erro ao gerar relatório");
    } finally {
      setLoading(false);
    }
  };

  const handleExportParticipation = async () => {
    if (!participationFilters.personId) {
      alert("Selecione uma pessoa");
      return;
    }

    try {
      const blob = await exportParticipationReport(
        participationFilters.personId,
        participationFilters,
      );

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `participacao-${participationFilters.personId}-${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Erro ao exportar relatório:", error);
      alert("Erro ao exportar relatório");
    }
  };

  const handleGenerateCoverageReport = async () => {
    if (!coverageFilters.startDate || !coverageFilters.endDate) {
      alert("Preencha as datas");
      return;
    }

    setLoading(true);
    try {
      const data = await getSectorCoverageReport(coverageFilters);
      setCoverageReport(data);
    } catch (error) {
      console.error("Erro ao gerar relatório:", error);
      alert("Erro ao gerar relatório");
    } finally {
      setLoading(false);
    }
  };

  const handleExportCoverage = async () => {
    try {
      const blob = await exportSectorCoverageReport(coverageFilters);

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cobertura-setores-${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Erro ao exportar relatório:", error);
      alert("Erro ao exportar relatório");
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
        <p className="text-gray-600 mt-1">
          Analise participação e cobertura das escalas
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex gap-8">
            <button
              onClick={() => setActiveTab("participation")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === "participation"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <UserGroupIcon className="w-5 h-5" />
                Participação Individual
              </div>
            </button>
            <button
              onClick={() => setActiveTab("coverage")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === "coverage"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <ChartBarIcon className="w-5 h-5" />
                Cobertura por Setor
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Participation Report */}
      {activeTab === "participation" && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Filtros</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pessoa *
                </label>
                <select
                  value={participationFilters.personId}
                  onChange={(e) =>
                    setParticipationFilters({
                      ...participationFilters,
                      personId: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione uma pessoa</option>
                  {persons.map((person) => (
                    <option key={person._id} value={person._id}>
                      {person.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data Início *
                </label>
                <input
                  type="date"
                  value={participationFilters.startDate}
                  onChange={(e) =>
                    setParticipationFilters({
                      ...participationFilters,
                      startDate: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data Fim *
                </label>
                <input
                  type="date"
                  value={participationFilters.endDate}
                  onChange={(e) =>
                    setParticipationFilters({
                      ...participationFilters,
                      endDate: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex items-end gap-2">
                <button
                  onClick={handleGenerateParticipationReport}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  {loading ? "Gerando..." : "Gerar"}
                </button>
                {participationReport && (
                  <button
                    onClick={handleExportParticipation}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    title="Exportar CSV"
                  >
                    <ArrowDownTrayIcon className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Report Results */}
          {participationReport && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  {participationReport.person.name}
                </h2>
                <p className="text-gray-600">
                  {participationReport.person.email}
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-600 mb-1">
                    Total de Participações
                  </p>
                  <p className="text-3xl font-bold text-blue-900">
                    {participationReport.totalParticipations}
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-green-600 mb-1">
                    Setores Diferentes
                  </p>
                  <p className="text-3xl font-bold text-green-900">
                    {participationReport.sectorBreakdown.length}
                  </p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-purple-600 mb-1">Média por Mês</p>
                  <p className="text-3xl font-bold text-purple-900">
                    {participationReport.averagePerMonth.toFixed(1)}
                  </p>
                </div>
              </div>

              {/* Sector Breakdown */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Por Setor
                </h3>
                <div className="space-y-2">
                  {participationReport.sectorBreakdown.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-medium text-gray-900">
                          {item.sectorName}
                        </span>
                      </div>
                      <span className="text-gray-600">
                        {item.count} escalas
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed List */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Histórico Detalhado
                </h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Data
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Setor
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Horário
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {participationReport.rosters.map((roster) => (
                        <tr key={roster._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {format(new Date(roster.date), "dd/MM/yyyy")}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{
                                  backgroundColor: roster.sectorId.color,
                                }}
                              />
                              {roster.sectorId.name}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {roster.startTime} - {roster.endTime}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                roster.status === "completed"
                                  ? "bg-green-100 text-green-800"
                                  : roster.status === "scheduled"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {roster.status === "completed"
                                ? "Concluída"
                                : roster.status === "scheduled"
                                  ? "Agendada"
                                  : "Cancelada"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Coverage Report */}
      {activeTab === "coverage" && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Filtros</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Setor (opcional)
                </label>
                <select
                  value={coverageFilters.sectorId}
                  onChange={(e) =>
                    setCoverageFilters({
                      ...coverageFilters,
                      sectorId: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Todos os setores</option>
                  {sectors.map((sector) => (
                    <option key={sector._id} value={sector._id}>
                      {sector.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data Início *
                </label>
                <input
                  type="date"
                  value={coverageFilters.startDate}
                  onChange={(e) =>
                    setCoverageFilters({
                      ...coverageFilters,
                      startDate: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data Fim *
                </label>
                <input
                  type="date"
                  value={coverageFilters.endDate}
                  onChange={(e) =>
                    setCoverageFilters({
                      ...coverageFilters,
                      endDate: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex items-end gap-2">
                <button
                  onClick={handleGenerateCoverageReport}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  {loading ? "Gerando..." : "Gerar"}
                </button>
                {coverageReport && (
                  <button
                    onClick={handleExportCoverage}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    title="Exportar CSV"
                  >
                    <ArrowDownTrayIcon className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Report Results */}
          {coverageReport && (
            <div className="space-y-4">
              {coverageReport.sectors.map((sector) => (
                <div
                  key={sector.sectorId}
                  className="bg-white rounded-lg shadow-sm p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: sector.color }}
                        />
                        <h3 className="text-xl font-bold text-gray-900">
                          {sector.sectorName}
                        </h3>
                      </div>
                      <p className="text-sm text-gray-600">
                        {sector.totalRosters} escalas no período
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {sector.averageCoveragePercentage.toFixed(0)}%
                      </p>
                      <p className="text-sm text-gray-600">cobertura média</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 rounded-lg p-3">
                      <p className="text-xs text-blue-600 mb-1">
                        Escalas Completas
                      </p>
                      <p className="text-2xl font-bold text-blue-900">
                        {sector.rostersWithMinimumStaff}
                      </p>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-3">
                      <p className="text-xs text-orange-600 mb-1">
                        Incompletas
                      </p>
                      <p className="text-2xl font-bold text-orange-900">
                        {sector.rostersUnderStaffed}
                      </p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3">
                      <p className="text-xs text-green-600 mb-1">
                        Pessoas Únicas
                      </p>
                      <p className="text-2xl font-bold text-green-900">
                        {sector.uniquePeopleCount}
                      </p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-3">
                      <p className="text-xs text-purple-600 mb-1">
                        Média por Escala
                      </p>
                      <p className="text-2xl font-bold text-purple-900">
                        {sector.averagePeoplePerRoster.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
