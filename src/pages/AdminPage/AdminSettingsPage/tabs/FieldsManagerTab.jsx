import React from "react";

function FieldsManagerTab({
  ticketEnabled,
  setTicketEnabled,
  fieldsEnabled,
  setFieldsEnabled,
  fieldsRequired,
  setFieldsRequired,
  handleSaveSettings,
  settingsSaving,
  // i18n overrides (ES)
  esActive,
  setEsActive,
  esFieldsEnabled,
  setEsFieldsEnabled,
  esFieldsRequired,
  setEsFieldsRequired,
  onSaveI18n,
  savingI18n,
}) {
  const toggleReq = (key) => (e) =>
    setFieldsRequired((prev) => ({ ...prev, [key]: e.target.checked }));
  const toggleEn = (key, reqKey) => (e) => {
    const val = e.target.checked;
    setFieldsEnabled((prev) => ({ ...prev, [key]: val }));
    if (!val && reqKey) {
      setFieldsRequired((prev) => ({ ...prev, [reqKey]: false }));
    }
  };
  return (
    <div
      className="bg-white/90 p-6 rounded-2xl shadow-lg border"
      style={{ borderColor: "#5170ff" }}
    >
      <h2 className="text-xl font-semibold mb-4" style={{ color: "#1801ad" }}>
        Campos
      </h2>
      <div
        className="mb-4 p-4 border rounded-lg bg-gray-50 flex flex-col gap-3"
        style={{ borderColor: "#bcd2ff" }}
      >
        <label
          className="flex items-center gap-2 text-sm"
          style={{ color: "#1801ad" }}
        >
          <input
            type="checkbox"
            className="accent-blue-600"
            checked={ticketEnabled}
            onChange={(e) => setTicketEnabled(e.target.checked)}
          />
          Habilitar campo de Ticket no formulário de agendamento
        </label>
        <p className="text-xs text-gray-600">
          Habilite para permitir que clientes informem um número de ticket
          (somente números).
        </p>
        <div className="h-px bg-blue-100 my-2" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="flex items-center justify-between gap-4 p-2 rounded bg-white/70 border border-blue-100">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!fieldsEnabled.enableGuestName}
                onChange={toggleEn("enableGuestName", "requireGuestName")}
              />
              <span>Nome completo</span>
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!fieldsRequired.requireGuestName}
                onChange={toggleReq("requireGuestName")}
                disabled={!fieldsEnabled.enableGuestName}
              />
              Obrigatório
            </label>
          </div>
          <div className="flex items-center justify-between gap-4 p-2 rounded bg-white/70 border border-blue-100">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!fieldsEnabled.enableAttendeeEmail}
                onChange={toggleEn(
                  "enableAttendeeEmail",
                  "requireAttendeeEmail"
                )}
              />
              <span>E-mail</span>
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!fieldsRequired.requireAttendeeEmail}
                onChange={toggleReq("requireAttendeeEmail")}
                disabled={!fieldsEnabled.enableAttendeeEmail}
              />
              Obrigatório
            </label>
          </div>
          <div className="flex items-center justify-between gap-4 p-2 rounded bg-white/70 border border-blue-100">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!fieldsEnabled.enablePhoneNumber}
                onChange={toggleEn("enablePhoneNumber", "requirePhoneNumber")}
              />
              <span>Celular</span>
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!fieldsRequired.requirePhoneNumber}
                onChange={toggleReq("requirePhoneNumber")}
                disabled={!fieldsEnabled.enablePhoneNumber}
              />
              Obrigatório
            </label>
          </div>
          <div className="flex items-center justify-between gap-4 p-2 rounded bg-white/70 border border-blue-100">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!fieldsEnabled.enableEstablishmentName}
                onChange={toggleEn(
                  "enableEstablishmentName",
                  "requireEstablishmentName"
                )}
              />
              <span>Nome do estabelecimento</span>
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!fieldsRequired.requireEstablishmentName}
                onChange={toggleReq("requireEstablishmentName")}
                disabled={!fieldsEnabled.enableEstablishmentName}
              />
              Obrigatório
            </label>
          </div>
          <div className="flex items-center justify-between gap-4 p-2 rounded bg-white/70 border border-blue-100">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!fieldsEnabled.enableCnpj}
                onChange={toggleEn("enableCnpj", "requireCnpj")}
              />
              <span>CPF/CNPJ</span>
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!fieldsRequired.requireCnpj}
                onChange={toggleReq("requireCnpj")}
                disabled={!fieldsEnabled.enableCnpj}
              />
              Obrigatório
            </label>
          </div>
          {null}
        </div>
        {/* Seção Gestor removida para simplificar conforme nova regra */}
        <div className="flex justify-end">
          <button
            type="button"
            disabled={settingsSaving}
            onClick={handleSaveSettings}
            className="px-4 py-2 rounded text-sm font-semibold shadow"
            style={{ background: "#1801ad", color: "#fff" }}
          >
            {settingsSaving ? "Salvando..." : "Salvar Configuração"}
          </button>
        </div>
      </div>

      {/* Overrides por idioma (ES) */}
      <div
        className="mt-6 p-4 border rounded-lg bg-gray-50"
        style={{ borderColor: "#bcd2ff" }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold" style={{ color: "#1801ad" }}>
            Overrides por idioma (ES)
          </h3>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="accent-blue-600"
              checked={!!esActive}
              onChange={(e) => setEsActive(e.target.checked)}
            />
            Ativar ES
          </label>
        </div>
        <p className="text-xs text-gray-600 mt-1">
          Defina visibilidade e obrigatoriedade específicas para o idioma
          Espanhol (ES). Se desativado, os campos seguem a configuração padrão.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 text-sm">
          {/* Exemplo de conjunto mínimo, incluindo CNPJ */}
          <div className="flex items-center justify-between gap-4 p-2 rounded bg-white/70 border border-blue-100">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!esFieldsEnabled.enableCnpj}
                onChange={(e) =>
                  setEsFieldsEnabled((prev) => ({
                    ...prev,
                    enableCnpj: e.target.checked,
                  }))
                }
                disabled={!esActive}
              />
              <span>CPF/CNPJ (ES)</span>
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!esFieldsRequired.requireCnpj}
                onChange={(e) =>
                  setEsFieldsRequired((prev) => ({
                    ...prev,
                    requireCnpj: e.target.checked,
                  }))
                }
                disabled={!esActive || !esFieldsEnabled.enableCnpj}
              />
              Obrigatório
            </label>
          </div>

          {/* Outros campos (opcional, pode-se expandir) */}
          <div className="flex items-center justify-between gap-4 p-2 rounded bg-white/70 border border-blue-100">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!esFieldsEnabled.enableGuestName}
                onChange={(e) =>
                  setEsFieldsEnabled((prev) => ({
                    ...prev,
                    enableGuestName: e.target.checked,
                  }))
                }
                disabled={!esActive}
              />
              <span>Nome completo (ES)</span>
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-blue-600"
                checked={!!esFieldsRequired.requireGuestName}
                onChange={(e) =>
                  setEsFieldsRequired((prev) => ({
                    ...prev,
                    requireGuestName: e.target.checked,
                  }))
                }
                disabled={!esActive || !esFieldsEnabled.enableGuestName}
              />
              Obrigatório
            </label>
          </div>
        </div>

        <div className="flex justify-end mt-3">
          <button
            type="button"
            disabled={!!savingI18n}
            onClick={onSaveI18n}
            className="px-4 py-2 rounded text-sm font-semibold shadow"
            style={{ background: "#1801ad", color: "#fff" }}
          >
            {savingI18n
              ? "Salvando..."
              : esActive
              ? "Salvar Overrides ES"
              : "Remover Overrides ES"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default FieldsManagerTab;
