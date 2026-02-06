import { useState, useEffect } from "react";
import {
  sendTestReminder,
  getReminderSettings,
  getRosters,
} from "../../services/rosterService";
import {
  PhoneIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

export default function RosterReminderTest() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [testType, setTestType] = useState("generic"); // generic ou specific
  const [rosters, setRosters] = useState([]);
  const [selectedRoster, setSelectedRoster] = useState("");
  const [selectedPerson, setSelectedPerson] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    loadSettings();
    if (testType === "specific") {
      loadRosters();
    }
  }, [testType]);

  const loadSettings = async () => {
    try {
      const response = await getReminderSettings();
      setSettings(response.rosterReminders);
    } catch (error) {
      console.error("Erro ao carregar configurações:", error);
    }
  };

  const loadRosters = async () => {
    try {
      const response = await getRosters({
        status: "scheduled",
        limit: 50,
      });
      setRosters(response.rosters || []);
    } catch (error) {
      console.error("Erro ao carregar escalas:", error);
    }
  };

  const handleSendTest = async () => {
    if (!phoneNumber) {
      alert("Digite um número de telefone");
      return;
    }

    if (testType === "specific" && (!selectedRoster || !selectedPerson)) {
      alert("Selecione uma escala e uma pessoa");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const payload = {
        phoneNumber,
      };

      if (testType === "specific") {
        payload.rosterId = selectedRoster;
        payload.personId = selectedPerson;
      }

      const response = await sendTestReminder(payload);
      setResult({
        success: true,
        data: response,
      });
    } catch (error) {
      setResult({
        success: false,
        error: error.response?.data?.error || error.message,
        details: error.response?.data?.details,
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedRosterData = rosters.find((r) => r._id === selectedRoster);
  const availablePeople = selectedRosterData?.assignedPeople || [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Teste de Lembretes WhatsApp
        </h1>
        <p className="text-gray-600 mt-1">
          Envie um lembrete de teste para validar a configuração
        </p>
      </div>

      {/* Status das Configurações */}
      {settings && (
        <div
          className={`mb-6 p-4 rounded-lg ${settings.enabled ? "bg-green-50 border border-green-200" : "bg-yellow-50 border border-yellow-200"}`}
        >
          <div className="flex items-center gap-2 mb-2">
            {settings.enabled ? (
              <CheckCircleIcon className="w-5 h-5 text-green-600" />
            ) : (
              <XCircleIcon className="w-5 h-5 text-yellow-600" />
            )}
            <span className="font-semibold">
              Status:{" "}
              {settings.enabled
                ? "Lembretes Habilitados"
                : "Lembretes Desabilitados"}
            </span>
          </div>
          {settings.enabled && settings.reminders?.length > 0 && (
            <p className="text-sm text-gray-600">
              Configurados:{" "}
              {settings.reminders.map((r) => `${r.days} dias antes`).join(", ")}
            </p>
          )}
          {!settings.enabled && (
            <p className="text-sm text-yellow-700 mt-1">
              Configure os lembretes em Configurações de Escalas para começar a
              usar
            </p>
          )}
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {/* Tipo de Teste */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de Teste
          </label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                value="generic"
                checked={testType === "generic"}
                onChange={(e) => setTestType(e.target.value)}
                className="mr-2"
              />
              <span>Mensagem Genérica</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="specific"
                checked={testType === "specific"}
                onChange={(e) => setTestType(e.target.value)}
                className="mr-2"
              />
              <span>Escala Específica</span>
            </label>
          </div>
        </div>

        {/* Telefone */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Número de Telefone (com DDD)
          </label>
          <div className="relative">
            <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="11999999999"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Digite apenas números, com DDD (ex: 11999999999)
          </p>
        </div>

        {/* Seleção de Escala e Pessoa */}
        {testType === "specific" && (
          <>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Escala
              </label>
              <select
                value={selectedRoster}
                onChange={(e) => {
                  setSelectedRoster(e.target.value);
                  setSelectedPerson("");
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Selecione uma escala</option>
                {rosters.map((roster) => (
                  <option key={roster._id} value={roster._id}>
                    {roster.sectorId?.name} -{" "}
                    {new Date(roster.date).toLocaleDateString()} -{" "}
                    {roster.startTime}
                  </option>
                ))}
              </select>
            </div>

            {selectedRoster && availablePeople.length > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pessoa
                </label>
                <select
                  value={selectedPerson}
                  onChange={(e) => setSelectedPerson(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione uma pessoa</option>
                  {availablePeople.map((assignment) => (
                    <option
                      key={assignment.personId._id}
                      value={assignment.personId._id}
                    >
                      {assignment.personId.name} - {assignment.role}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </>
        )}

        {/* Template Preview */}
        {settings?.template && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-2">
              Template da Mensagem:
            </p>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">
              {settings.template}
            </p>
          </div>
        )}

        {/* Botão de Envio */}
        <button
          onClick={handleSendTest}
          disabled={loading || !phoneNumber}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Enviando...
            </>
          ) : (
            <>
              <PhoneIcon className="w-5 h-5" />
              Enviar Teste
            </>
          )}
        </button>
      </div>

      {/* Resultado */}
      {result && (
        <div
          className={`mt-6 p-6 rounded-lg border ${
            result.success
              ? "bg-green-50 border-green-200"
              : "bg-red-50 border-red-200"
          }`}
        >
          <div className="flex items-start gap-3">
            {result.success ? (
              <CheckCircleIcon className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircleIcon className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <h3
                className={`font-semibold mb-2 ${
                  result.success ? "text-green-900" : "text-red-900"
                }`}
              >
                {result.success
                  ? "✅ Lembrete enviado com sucesso!"
                  : "❌ Erro ao enviar lembrete"}
              </h3>
              {result.success && result.data && (
                <div className="space-y-2 text-sm text-green-800">
                  <p>
                    <strong>Telefone:</strong> {result.data.data.phone}
                  </p>
                  {result.data.data.roster && (
                    <p>
                      <strong>Escala:</strong> {result.data.data.roster.sector}{" "}
                      -{" "}
                      {new Date(
                        result.data.data.roster.date,
                      ).toLocaleDateString()}
                    </p>
                  )}
                  {result.data.data.person && (
                    <p>
                      <strong>Pessoa:</strong> {result.data.data.person.name}
                    </p>
                  )}
                  <div className="mt-3 p-3 bg-white rounded border border-green-200">
                    <p className="text-xs text-gray-600 mb-1">
                      Mensagem enviada:
                    </p>
                    <p className="text-sm whitespace-pre-wrap">
                      {result.data.data.messageContent}
                    </p>
                  </div>
                </div>
              )}
              {!result.success && (
                <div className="text-sm text-red-800">
                  <p className="mb-1">
                    <strong>Erro:</strong> {result.error}
                  </p>
                  {result.details && (
                    <p className="text-xs text-red-600 mt-2">
                      {result.details}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Informações */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">ℹ️ Informações</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>
            • Os lembretes reais são enviados automaticamente às 08:00
            diariamente
          </li>
          <li>
            • O sistema verifica escalas futuras baseado nas configurações (ex:
            15, 7, 1 dia antes)
          </li>
          <li>• Cada lembrete é enviado apenas uma vez por pessoa/escala</li>
          <li>• Configure os dias de antecedência em Config. Escalas</li>
        </ul>
      </div>
    </div>
  );
}
