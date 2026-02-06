import React, { useEffect, useState } from "react";
import {
  getMyZapierConfig,
  updateMyZapierConfig,
} from "../../../../services/apiService";

const Field = ({ label, children }) => (
  <label className="flex flex-col gap-1 text-sm text-blue-900">
    <span className="font-medium">{label}</span>
    {children}
  </label>
);

const SUMMARY_OPTIONS = [
  {
    value: "epafras",
    label: "Processar resumo e atualizar Movidesk automaticamente",
  },
  {
    value: "direct",
    label: "Zapier faz todo o processamento (Epafras apenas envia dados)",
  },
];

function formatDate(isoString) {
  if (!isoString) return null;
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleString();
  } catch {
    return null;
  }
}

function mapResponse(data) {
  return {
    enabled: !!data?.enabled,
    transcriptWebhookUrl: data?.transcriptWebhookUrl || "",
    summaryMode: data?.summaryMode || "epafras",
    hasCallbackToken: !!data?.hasCallbackToken,
    lastErrorAt: data?.lastErrorAt || null,
    lastErrorMessage: data?.lastErrorMessage || null,
  };
}

export default function ZapierTab() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cfg, setCfg] = useState({
    enabled: false,
    transcriptWebhookUrl: "",
    summaryMode: "epafras",
    hasCallbackToken: false,
    lastErrorAt: null,
    lastErrorMessage: null,
  });
  const [tokenInput, setTokenInput] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getMyZapierConfig();
        if (!cancelled) {
          setCfg(mapResponse(data));
          setTokenInput("");
        }
      } catch (e) {
        if (!cancelled) {
          setFeedback({ type: "error", msg: e.message });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = async (
    payload,
    { resetTokenInput = true, successMessage } = {}
  ) => {
    setSaving(true);
    setFeedback(null);
    try {
      const resp = await updateMyZapierConfig(payload);
      const mapped = mapResponse(resp);
      setCfg(mapped);
      if (resetTokenInput) setTokenInput("");
      setFeedback({
        type: "success",
        msg: successMessage || resp?.message || "Configuração salva.",
      });
      return resp;
    } catch (e) {
      setFeedback({ type: "error", msg: e.message });
      throw e;
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    const nextEnabled = !cfg.enabled;
    setCfg((current) => ({ ...current, enabled: nextEnabled }));
    try {
      await persist(
        { enabled: nextEnabled },
        {
          resetTokenInput: false,
          successMessage: nextEnabled
            ? "Integração ativada."
            : "Integração desativada.",
        }
      );
    } catch {
      setCfg((current) => ({ ...current, enabled: !nextEnabled }));
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const payload = {
      enabled: cfg.enabled,
      transcriptWebhookUrl: cfg.transcriptWebhookUrl,
      summaryMode: cfg.summaryMode,
    };
    const trimmedToken = tokenInput.trim();
    if (trimmedToken) {
      payload.callbackToken = trimmedToken;
    }
    await persist(payload);
  };

  const handleResetToken = async () => {
    await persist(
      { resetToken: true },
      { resetTokenInput: true, successMessage: "Token removido." }
    );
  };

  const handleClearError = async () => {
    await persist(
      { clearError: true },
      { resetTokenInput: false, successMessage: "Aviso de erro limpo." }
    );
  };

  if (loading) {
    return (
      <div className="p-4 flex items-center gap-3 text-blue-800">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-b-transparent border-blue-500" />
        <span>Carregando integração Zapier...</span>
      </div>
    );
  }

  const lastErrorDate = formatDate(cfg.lastErrorAt);

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-blue-900">
          Integração Zapier
        </h2>
        <p className="text-sm text-blue-800/80">
          Envie transcrições das reuniões para um webhook do Zapier e receba de
          volta o resumo gerado pelo seu fluxo.
        </p>
      </div>

      <div className="space-y-4 border rounded px-4 py-4 bg-blue-50/50">
        <Field label="Status da integração">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggle}
              className={`px-4 py-2 rounded-md text-sm font-medium shadow border transition-colors ${
                cfg.enabled
                  ? "bg-green-600 text-white border-green-600"
                  : "bg-white text-blue-700 border-blue-300"
              }`}
              disabled={saving}
            >
              {cfg.enabled ? "Ativada" : "Desativada"}
            </button>
            <span className="text-xs text-blue-700">
              {cfg.enabled
                ? "Transcrições prontas serão enviada ao Zapier."
                : "Nenhum dado será enviado."}
            </span>
          </div>
        </Field>

        <Field label="Webhook de transcrição">
          <input
            type="url"
            className="border rounded px-3 py-2 text-sm w-full"
            placeholder="https://hooks.zapier.com/..."
            value={cfg.transcriptWebhookUrl}
            onChange={(e) =>
              setCfg((current) => ({
                ...current,
                transcriptWebhookUrl: e.target.value,
              }))
            }
            required={cfg.enabled}
          />
          <span className="text-xs text-blue-700 mt-1">
            Informe o webhook que receberá os dados do agendamento quando a
            transcrição estiver pronta.
          </span>
        </Field>

        <Field label="Modo de resumo">
          <select
            className="border rounded px-3 py-2 text-sm w-full"
            value={cfg.summaryMode}
            onChange={(e) =>
              setCfg((current) => ({
                ...current,
                summaryMode: e.target.value,
              }))
            }
          >
            {SUMMARY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <span className="text-xs text-blue-700 mt-1">
            Escolha se o Epafras continua anexando o resumo no Movidesk ou se o
            Zapier assume todo o fluxo.
          </span>
        </Field>

        <Field label="Token de callback">
          <input
            type="text"
            className="border rounded px-3 py-2 text-sm w-full"
            placeholder="Opcional: valide o retorno usando um token Bearer"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            maxLength={256}
          />
          <div className="flex items-center justify-between text-xs text-blue-700 mt-1">
            <span>
              {cfg.hasCallbackToken
                ? "Um token está cadastrado. Envie um novo valor para substituí-lo."
                : "Nenhum token cadastrado."}
            </span>
            {cfg.hasCallbackToken && (
              <button
                type="button"
                onClick={handleResetToken}
                className="text-red-600 hover:underline"
                disabled={saving}
              >
                Remover token
              </button>
            )}
          </div>
        </Field>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-md text-sm font-medium shadow border border-transparent bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
          >
            {saving ? "Salvando..." : "Salvar alterações"}
          </button>
          <button
            type="button"
            onClick={() => setTokenInput("")}
            className="px-4 py-2 rounded-md text-sm font-medium shadow border border-blue-200 text-blue-700 hover:bg-blue-50"
            disabled={saving || !tokenInput}
          >
            Limpar token digitado
          </button>
        </div>
      </div>

      {cfg.lastErrorMessage && (
        <div className="border border-red-200 bg-red-50 rounded px-4 py-3 text-sm text-red-700 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <strong>Último erro ao enviar para o Zapier</strong>
            <button
              type="button"
              onClick={handleClearError}
              className="text-red-600 underline-offset-2 hover:underline"
              disabled={saving}
            >
              Limpar aviso
            </button>
          </div>
          {lastErrorDate && (
            <p className="text-xs text-red-600/80">{lastErrorDate}</p>
          )}
          <p className="whitespace-pre-wrap break-words">
            {cfg.lastErrorMessage}
          </p>
        </div>
      )}

      {feedback && (
        <p
          className={`text-sm ${
            feedback.type === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {feedback.msg}
        </p>
      )}
    </div>
  );
}
