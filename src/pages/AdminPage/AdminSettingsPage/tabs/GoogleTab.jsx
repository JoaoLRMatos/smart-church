import React from "react";

function GoogleTab({
  isGoogleConnected,
  googleConsent,
  setGoogleConsent,
  handleConnectGoogle,
  calendars,
  selectedCalendar,
  setSelectedCalendar,
  handleSaveConfig,
  isSaving,
  bookingAdvanceMinutes,
  setBookingAdvanceMinutes,
  bookingMaxDaysAhead,
  setBookingMaxDaysAhead,
  onSaveBookingRules,
  savingBookingRules,
  availabilitySource,
  onSaveAvailabilitySource,
  savingAvailabilitySource,
}) {
  const PRESETS = [
    { label: "12h", value: 12 * 60 },
    { label: "24h", value: 24 * 60 },
    { label: "36h", value: 36 * 60 },
    { label: "48h", value: 48 * 60 },
    { label: "72h", value: 72 * 60 },
  ];
  return (
    <div
      className="bg-white/90 p-6 rounded-2xl shadow-lg border"
      style={{ borderColor: "#5170ff" }}
    >
      <h2 className="text-xl font-semibold mb-2" style={{ color: "#1801ad" }}>
        Integração Google Calendar
      </h2>

      {/* Seção: Conexão */}
      <section className="space-y-3">
        <p className="text-sm" style={{ color: "#1801ad" }}>
          Para conectar ou trocar sua conta Google, é necessário aceitar os{" "}
          <a
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-medium"
            style={{ color: "#5170ff" }}
          >
            Termos de Uso
          </a>{" "}
          e a{" "}
          <a
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-medium"
            style={{ color: "#5170ff" }}
          >
            Política de Privacidade
          </a>
        </p>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={googleConsent}
            onChange={(e) => setGoogleConsent(e.target.checked)}
            className="accent-blue-600"
          />
          <span className="text-sm" style={{ color: "#1801ad" }}>
            Li e aceito os{" "}
            <a
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium"
              style={{ color: "#5170ff" }}
            >
              Termos de Uso
            </a>{" "}
            e a{" "}
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium"
              style={{ color: "#5170ff" }}
            >
              Política de Privacidade
            </a>
          </span>
        </label>
        <div className="flex items-center gap-3">
          {isGoogleConnected ? (
            <>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-green-600">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                Conectado com sucesso
              </span>
              <button
                onClick={handleConnectGoogle}
                className="ml-auto text-sm font-medium hover:underline transition-colors"
                style={{ color: "#5170ff" }}
              >
                Trocar conta
              </button>
            </>
          ) : (
            <button
              onClick={handleConnectGoogle}
              disabled={!googleConsent}
              style={{ background: "#5170ff", color: "#fff" }}
              className="font-semibold py-2 px-4 rounded hover:opacity-90 disabled:bg-gray-300 transition-all"
              title={!googleConsent ? "Aceite os termos para continuar" : ""}
            >
              Conectar com Google
            </button>
          )}
        </div>
      </section>

      {/* Seção: Calendário */}
      {isGoogleConnected && (
        <section className="mt-8">
          <div
            className="pb-4 mb-4 border-b"
            style={{ borderColor: "#e2e8f0" }}
          >
            <h3 className="text-lg font-semibold" style={{ color: "#1801ad" }}>
              Calendário de Disponibilidade
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Selecione o calendário que usaremos para checar horários livres.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <select
                value={selectedCalendar}
                onChange={(e) => setSelectedCalendar(e.target.value)}
                className="p-2 rounded-md w-full focus:ring-2"
                style={{ borderColor: "#5170ff", color: "#1801ad" }}
              >
                <option value="" disabled>
                  Selecione um calendário...
                </option>
                {calendars.map((cal) => (
                  <option key={cal.id} value={cal.id}>
                    {cal.summary} {cal.primary && "(Principal)"}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-start justify-end">
              <button
                onClick={handleSaveConfig}
                disabled={!selectedCalendar || isSaving}
                style={{ background: "#5170ff", color: "#fff" }}
                className="h-10 px-4 rounded font-semibold hover:opacity-90 disabled:bg-gray-300 transition-all"
              >
                {isSaving ? "Salvando..." : "Salvar Calendário"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Seção: Fonte de Disponibilidade */}
      {isGoogleConnected && (
        <section className="mt-8">
          <div
            className="pb-4 mb-4 border-b"
            style={{ borderColor: "#e2e8f0" }}
          >
            <h3 className="text-lg font-semibold" style={{ color: "#1801ad" }}>
              Fonte de Disponibilidade
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Escolha de onde os horários disponíveis serão buscados.
            </p>
          </div>
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-blue-50 transition">
              <input
                type="radio"
                name="availabilitySource"
                value="google"
                checked={availabilitySource === "google"}
                onChange={(e) => onSaveAvailabilitySource(e.target.value)}
                disabled={savingAvailabilitySource}
                className="accent-blue-600 w-4 h-4"
              />
              <div>
                <div
                  className="font-medium text-sm"
                  style={{ color: "#1801ad" }}
                >
                  Google Calendar
                </div>
                <div className="text-xs text-gray-500">
                  Busca eventos "Disponível" no Google Calendar
                </div>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-blue-50 transition">
              <input
                type="radio"
                name="availabilitySource"
                value="internal"
                checked={availabilitySource === "internal"}
                onChange={(e) => onSaveAvailabilitySource(e.target.value)}
                disabled={savingAvailabilitySource}
                className="accent-blue-600 w-4 h-4"
              />
              <div>
                <div
                  className="font-medium text-sm"
                  style={{ color: "#1801ad" }}
                >
                  Calendário Interno
                </div>
                <div className="text-xs text-gray-500">
                  Usa apenas os horários cadastrados na página de Calendário
                </div>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-blue-50 transition">
              <input
                type="radio"
                name="availabilitySource"
                value="both"
                checked={availabilitySource === "both"}
                onChange={(e) => onSaveAvailabilitySource(e.target.value)}
                disabled={savingAvailabilitySource}
                className="accent-blue-600 w-4 h-4"
              />
              <div>
                <div
                  className="font-medium text-sm"
                  style={{ color: "#1801ad" }}
                >
                  Ambos
                </div>
                <div className="text-xs text-gray-500">
                  Combina horários do Google Calendar e do Calendário Interno
                </div>
              </div>
            </label>
          </div>
        </section>
      )}

      {/* Seção: Regras de Antecedência */}
      {isGoogleConnected && (
        <section className="mt-10">
          <div
            className="pb-4 mb-6 border-b"
            style={{ borderColor: "#e2e8f0" }}
          >
            <h3 className="text-lg font-semibold" style={{ color: "#1801ad" }}>
              Regras de Antecedência
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Controle a janela de agendamento exibida aos usuários.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-medium"
                style={{ color: "#1801ad" }}
              >
                Antecedência mínima (minutos)
              </label>
              <div className="flex gap-2 flex-wrap">
                {PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setBookingAdvanceMinutes(p.value)}
                    className={`px-3 py-1 rounded text-xs font-medium border transition ${
                      bookingAdvanceMinutes === p.value
                        ? "bg-[#5170ff] text-white border-[#5170ff]"
                        : "bg-white text-[#1801ad] border-blue-200 hover:border-[#5170ff]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={0}
                max={60 * 24 * 90}
                value={bookingAdvanceMinutes}
                onChange={(e) =>
                  setBookingAdvanceMinutes(
                    Math.max(0, Math.min(60 * 24 * 90, Number(e.target.value)))
                  )
                }
                className="border rounded px-3 py-2 text-sm focus:ring-2"
                style={{ borderColor: "#5170ff" }}
              />
              <span className="text-xs text-gray-500">
                Ex: 720 = 12h, 1440 = 24h. Horários antes deste limite não
                aparecem.
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-medium"
                style={{ color: "#1801ad" }}
              >
                Limite máximo de dias à frente
              </label>
              <div className="flex gap-2 flex-wrap">
                {[0, 7, 14, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setBookingMaxDaysAhead(d)}
                    className={`px-3 py-1 rounded text-xs font-medium border transition ${
                      bookingMaxDaysAhead === d
                        ? "bg-[#5170ff] text-white border-[#5170ff]"
                        : "bg-white text-[#1801ad] border-blue-200 hover:border-[#5170ff]"
                    }`}
                  >
                    {d === 0 ? "Sem limite" : `${d} dias`}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={0}
                max={365}
                value={bookingMaxDaysAhead}
                onChange={(e) =>
                  setBookingMaxDaysAhead(
                    Math.max(0, Math.min(365, Number(e.target.value)))
                  )
                }
                className="border rounded px-3 py-2 text-sm focus:ring-2"
                style={{ borderColor: "#5170ff" }}
              />
              <span className="text-xs text-gray-500">
                0 = sem limite. Se 7, oculta horários após 7 dias futuros.
              </span>
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <button
              type="button"
              disabled={savingBookingRules}
              onClick={onSaveBookingRules}
              className="px-5 py-2 rounded font-semibold text-sm transition"
              style={{
                background: savingBookingRules ? "#94a3b8" : "#5170ff",
                color: "#fff",
              }}
            >
              {savingBookingRules ? "Salvando..." : "Salvar Regras"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export default GoogleTab;
