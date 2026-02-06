import React, { useEffect, useState } from "react";
import WhatsappConnectModal from "../../../../components/Whatsapp/WhatsappConnectModal.jsx";
import StatusBadge from "../components/StatusBadge";
import {
  getMyMessagingProvider,
  updateMyMessagingProvider,
  testMessagingSend,
  getMyMessagingTemplates,
  updateMyMessagingTemplates,
} from "../../../../services/apiService";

function WhatsappTab({
  tenant,
  waStatus,
  waLoading,
  showWaModal,
  setShowWaModal,
  setWaStatus,
}) {
  const [subTab, setSubTab] = useState("provider"); // 'provider' | 'messages'
  const [provider, setProvider] = useState("local");
  const [hasToken, setHasToken] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [savingProvider, setSavingProvider] = useState(false);
  const [savingToken, setSavingToken] = useState(false);
  const [testPhone, setTestPhone] = useState("");
  const [testMessage, setTestMessage] = useState("Mensagem de teste");
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await getMyMessagingProvider();
        setProvider(data.provider || "local");
        setHasToken(data.hasToken);
      } catch {
        // silencioso
      }
    })();
  }, []);

  const changeProvider = async (target) => {
    if (target === provider) return;
    setSavingProvider(true);
    setFeedback(null);
    try {
      await updateMyMessagingProvider({ provider: target });
      setProvider(target);
      setFeedback({
        type: "success",
        msg: `Provider alterado para ${target}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        msg: err.message || "Erro ao alterar provider",
      });
    } finally {
      setSavingProvider(false);
    }
  };

  const saveToken = async () => {
    if (!tokenInput) return;
    setSavingToken(true);
    setFeedback(null);
    try {
      await updateMyMessagingProvider({
        provider: "speedchat",
        speedchatToken: tokenInput,
      });
      setHasToken(true);
      setTokenInput("");
      setFeedback({ type: "success", msg: "Token salvo." });
    } catch (err) {
      setFeedback({
        type: "error",
        msg: err.message || "Erro ao salvar token",
      });
    } finally {
      setSavingToken(false);
    }
  };

  const handleTest = async () => {
    if (!testPhone) {
      setFeedback({ type: "error", msg: "Informe um número para teste." });
      return;
    }
    setTesting(true);
    setFeedback(null);
    try {
      const r = await testMessagingSend({
        phone: testPhone,
        message: testMessage,
      });
      setFeedback({
        type: "success",
        msg: r.success ? "Enviado (verifique o número)" : "Falha no envio",
      });
    } catch (e) {
      setFeedback({ type: "error", msg: e.message });
    } finally {
      setTesting(false);
    }
  };
  // --- Messaging subsection (inlined from MessagingTab) ---
  const [msgTemplates, setMsgTemplates] = useState({
    confirmationTemplate: "",
    reminderTemplate: "",
    optOutSignature: "",
  });
  const [msgSaving, setMsgSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getMyMessagingTemplates();
        setMsgTemplates((p) => ({ ...p, ...data }));
      } catch {
        // silencioso
      }
    };
    load();
  }, []);

  const renderPreview = (text) => {
    // simple placeholder render (keeps line breaks)
    return <div className="whitespace-pre-line">{text}</div>;
  };

  const handleSaveTemplates = async () => {
    setMsgSaving(true);
    try {
      await updateMyMessagingTemplates(msgTemplates);
      setFeedback({ type: "success", msg: "Templates salvos." });
    } catch (e) {
      setFeedback({
        type: "error",
        msg: e.message || "Erro ao salvar templates",
      });
    } finally {
      setMsgSaving(false);
    }
  };
  return (
    <div
      className="bg-white/90 p-6 rounded-2xl shadow-lg border flex flex-col gap-4"
      style={{ borderColor: "#5170ff" }}
    >
      <div className="flex items-center gap-2 mb-4">
        <button
          className="px-3 py-1 rounded-md text-sm font-medium"
          onClick={() => setSubTab("provider")}
          style={
            subTab === "provider"
              ? { background: "#5170ff", color: "#fff" }
              : {
                  background: "transparent",
                  color: "#1801ad",
                  border: "1px solid transparent",
                }
          }
        >
          Configuração
        </button>
        <button
          className="px-3 py-1 rounded-md text-sm font-medium"
          onClick={() => setSubTab("messages")}
          style={
            subTab === "messages"
              ? { background: "#5170ff", color: "#fff" }
              : {
                  background: "transparent",
                  color: "#1801ad",
                  border: "1px solid transparent",
                }
          }
        >
          Mensagens
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold" style={{ color: "#1801ad" }}>
          Integração de Mensagens
        </h2>
        <p className="text-sm" style={{ color: "#1801ad" }}>
          Provider ativo:{" "}
          <strong>
            {provider === "local" ? "WhatsApp via QR" : "SpeedChat"}
          </strong>
        </p>
      </div>

      {subTab === "provider" && provider === "local" && (
        <div className="space-y-4 border rounded-lg p-4 bg-blue-50/40">
          <div className="flex items-center gap-3 flex-wrap">
            <StatusBadge status={waStatus} loading={waLoading} />
            {(waStatus === "connected" || waStatus === "open") && (
              <span className="text-xs text-blue-700">
                Conectado ao microserviço local
              </span>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowWaModal(true)}
              className="px-4 py-2 rounded-md text-sm font-medium shadow border"
              style={{
                background: waStatus === "connected" ? "#25D366" : "#1801ad",
                color: "#fff",
              }}
            >
              {waStatus === "connected" ? "Ver Estado" : "Conectar / QR"}
            </button>
            <button
              type="button"
              disabled={savingProvider}
              onClick={() => changeProvider("speedchat")}
              className="px-4 py-2 rounded-md text-sm font-medium shadow bg-white border border-blue-300 text-blue-700 hover:bg-blue-100 disabled:opacity-60"
            >
              {savingProvider ? "Mudando..." : "Usar SpeedChat"}
            </button>
          </div>
          {/* Aviso de risco do uso via QR (não-oficial) */}
          <div className="rounded-md border border-amber-300 bg-amber-50 text-amber-900 p-3">
            <div className="font-semibold mb-1">Aviso importante</div>
            <ul className="list-disc ml-5 text-sm space-y-1">
              <li>
                A conexão via QR usa uma integração não-oficial e pode violar os
                Termos do WhatsApp, resultando em bloqueio temporário ou
                permanente do número.
              </li>
              <li>
                Recomenda-se usar um número dedicado, evitar disparos em massa e
                manter baixo volume, priorizando mensagens esperadas pelo
                destinatário.
              </li>
            </ul>
          </div>
          <ul className="text-xs text-blue-900 list-disc ml-5 space-y-1">
            <li>Status atualiza a cada 10s enquanto não conectado.</li>
            <li>Escaneie o QR no modal para vincular o número.</li>
            <li>Você pode migrar para SpeedChat quando quiser.</li>
          </ul>
        </div>
      )}

      {subTab === "provider" && provider === "speedchat" && (
        <div className="space-y-6 border rounded-lg p-4 bg-emerald-50/50">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm font-medium text-emerald-800">
              SpeedChat API Ativa
            </span>
            <button
              type="button"
              disabled={savingProvider}
              onClick={() => changeProvider("local")}
              className="px-3 py-1.5 rounded-md text-xs font-medium shadow bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
            >
              {savingProvider ? "Voltando..." : "Usar QR Local"}
            </button>
          </div>
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wide text-emerald-800 font-medium">
              Token SpeedChat
            </label>
            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-end">
              <input
                type="password"
                placeholder={hasToken ? "Token cadastrado" : "Informe o token"}
                className="border rounded px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-emerald-300 disabled:bg-gray-100 disabled:text-gray-500"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                disabled={hasToken}
              />
              {!hasToken && (
                <button
                  type="button"
                  disabled={savingToken || !tokenInput}
                  onClick={saveToken}
                  className="px-4 py-2 rounded-md text-sm font-medium shadow disabled:opacity-60 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {savingToken ? "Salvando..." : "Salvar Token"}
                </button>
              )}
              {hasToken && (
                <button
                  type="button"
                  onClick={async () => {
                    if (
                      window.confirm(
                        "Remover token SpeedChat? Envio de mensagens ficará indisponível até novo cadastro."
                      )
                    ) {
                      try {
                        await updateMyMessagingProvider({
                          provider: "speedchat",
                          speedchatToken: "",
                        });
                        setHasToken(false);
                        setFeedback({
                          type: "success",
                          msg: "Token removido.",
                        });
                      } catch (err) {
                        setFeedback({
                          type: "error",
                          msg: err.message || "Erro ao resetar token",
                        });
                      }
                    }
                  }}
                  className="px-4 py-2 rounded-md text-sm font-medium shadow bg-red-600 hover:bg-red-700 text-white"
                >
                  Resetar Token
                </button>
              )}
            </div>
            <p className="text:[11px] text-emerald-700">
              {hasToken
                ? "Token protegido. Contate o suporte para substituição."
                : "O token é armazenado de forma segura e não será exibido novamente."}
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-emerald-800">
              Envio de Teste
            </h4>
            <div className="flex flex-col gap-2">
              <input
                type="text"
                placeholder="Número (ex: 5599999999999)"
                className="border rounded px-3 py-2 text-sm"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
              />
              <textarea
                rows={3}
                className="border rounded px-3 py-2 text-sm"
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
              />
              <button
                type="button"
                onClick={handleTest}
                disabled={testing || !hasToken}
                className="inline-flex items-center px-4 py-2 rounded-md text-sm font-medium shadow disabled:opacity-60 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {testing ? "Enviando..." : "Enviar Teste"}
              </button>
              {!hasToken && (
                <p className="text-[11px] text-emerald-700">
                  Salve um token antes de enviar teste.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      {feedback && (
        <div
          className={`text-xs px-3 py-2 rounded border ${
            feedback.type === "success"
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          {feedback.msg}
        </div>
      )}
      {showWaModal && tenant?.slug && (
        <WhatsappConnectModal
          clientId={tenant.slug}
          onClose={() => {
            setShowWaModal(false);
            setWaStatus((s) => s);
          }}
        />
      )}
      {/* Seção de Mensagens (inline) */}
      {subTab === "messages" && (
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3
            className="text-xl font-semibold mb-4"
            style={{ color: "#1801ad" }}
          >
            Mensagens (Confirmação & Lembrete)
          </h3>
          <div className="text-sm space-y-2" style={{ color: "#1801ad" }}>
            <p>
              Personalize as mensagens e utilize os placeholders abaixo
              (substituídos automaticamente):
            </p>
            <ul className="grid md:grid-cols-2 gap-2 list-disc ml-5">
              <li className="text-xs">{`{tenant_name}`} - Nome da empresa</li>
              <li className="text-xs">{`{attendee_name}`} - Nome do contato</li>
              <li className="text-xs">
                {`{booking_date}`} - Data do agendamento
              </li>
              <li className="text-xs">
                {`{booking_time}`} - Hora do agendamento
              </li>
            </ul>
            <p className="text-xs text-gray-600">
              Limites: 500 caracteres por template. Assinatura (opt-out) anexada
              se preenchida.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-medium"
                style={{ color: "#1801ad" }}
              >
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
                {renderPreview(msgTemplates.confirmationTemplate)}
                {msgTemplates.optOutSignature && (
                  <>
                    {"\n"}
                    {msgTemplates.optOutSignature}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-medium"
                style={{ color: "#1801ad" }}
              >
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
                <span>
                  {msgTemplates.reminderTemplate.length}/500 caracteres
                </span>
                <span>Preview:</span>
              </div>
              <div className="p-3 rounded bg-gray-50 text-xs whitespace-pre-line border border-gray-200">
                {renderPreview(msgTemplates.reminderTemplate)}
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
                setMsgTemplates((p) => ({
                  ...p,
                  optOutSignature: e.target.value,
                }))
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
      )}
    </div>
  );
}

export default WhatsappTab;
