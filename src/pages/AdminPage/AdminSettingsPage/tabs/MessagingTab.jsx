import React from "react";

function MessagingTab({
  placeholdersInfo,
  msgTemplates,
  setMsgTemplates,
  renderPreview,
  handleSaveTemplates,
  msgSaving,
}) {
  return (
    <div
      className="bg-white/90 p-6 rounded-2xl shadow-lg border"
      style={{ borderColor: "#5170ff" }}
    >
      <h2 className="text-xl font-semibold mb-4" style={{ color: "#1801ad" }}>
        Mensagens (Confirmação & Lembrete)
      </h2>
      <div className="text-sm space-y-2" style={{ color: "#1801ad" }}>
        <p>
          Personalize as mensagens e utilize os placeholders abaixo
          (substituídos automaticamente):
        </p>
        <ul className="grid md:grid-cols-2 gap-2 list-disc ml-5">
          {placeholdersInfo.map((p) => (
            <li key={p.key} className="text-xs md:text-[11.5px]">
              <code className="bg-gray-100 px-1 py-[1px] rounded border border-gray-200 text-[11px] mr-1">
                {p.key}
              </code>
              {p.desc}
            </li>
          ))}
        </ul>
        <p className="text-xs text-gray-600">
          Limites: 500 caracteres por template. Assinatura (opt-out) anexada se
          preenchida.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium" style={{ color: "#1801ad" }}>
            Confirmação
          </label>
          <textarea
            rows={6}
            value={msgTemplates.confirmationTemplate}
            onChange={(e) =>
              setMsgTemplates((p) => ({
                ...p,
                confirmationTemplate: e.target.value,
              }))
            }
            className="w-full rounded-lg border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-sm px-3 py-2 font-sans text-sm"
          />
          <div className="text-xs text-gray-500 flex justify-between">
            <span>
              {msgTemplates.confirmationTemplate.length}/500 caracteres
            </span>
            <span>Preview:</span>
          </div>
          <div className="p-3 rounded bg-gray-50 text-xs whitespace-pre-line border border-gray-200">
            {renderPreview(msgTemplates.confirmationTemplate, "confirmation")}
            {msgTemplates.optOutSignature && (
              <>
                {"\n"}
                {msgTemplates.optOutSignature}
              </>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium" style={{ color: "#1801ad" }}>
            Lembrete
          </label>
          <textarea
            rows={6}
            value={msgTemplates.reminderTemplate}
            onChange={(e) =>
              setMsgTemplates((p) => ({
                ...p,
                reminderTemplate: e.target.value,
              }))
            }
            className="w-full rounded-lg border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-sm px-3 py-2 font-sans text-sm"
          />
          <div className="text-xs text-gray-500 flex justify-between">
            <span>{msgTemplates.reminderTemplate.length}/500 caracteres</span>
            <span>Preview:</span>
          </div>
          <div className="p-3 rounded bg-gray-50 text-xs whitespace-pre-line border border-gray-200">
            {renderPreview(msgTemplates.reminderTemplate, "reminder")}
            {msgTemplates.optOutSignature && (
              <>
                {"\n"}
                {msgTemplates.optOutSignature}
              </>
            )}
          </div>
        </div>
      </div>
      <div className="mt-6">
        <label className="text-sm font-medium" style={{ color: "#1801ad" }}>
          Assinatura / Opt-out (até 120 caracteres)
        </label>
        <input
          type="text"
          value={msgTemplates.optOutSignature}
          maxLength={120}
          onChange={(e) =>
            setMsgTemplates((p) => ({ ...p, optOutSignature: e.target.value }))
          }
          className="mt-1 block w-full rounded-lg border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-sm px-3 py-2 font-sans text-sm"
        />
        <p className="text-xs text-gray-500 mt-1">
          Ex: Para parar mensagens responda SAIR
        </p>
      </div>
      <div className="flex justify-end gap-3 mt-6">
        <button
          type="button"
          disabled={msgSaving}
          onClick={handleSaveTemplates}
          className="px-5 py-2 rounded-lg font-semibold shadow text-sm hover:opacity-90 disabled:bg-gray-300"
          style={{ background: "#1801ad", color: "#fff" }}
        >
          {msgSaving ? "Salvando..." : "Salvar Templates"}
        </button>
      </div>
    </div>
  );
}

export default MessagingTab;
