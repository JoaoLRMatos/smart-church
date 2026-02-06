import React, { useEffect, useState } from "react";
import {
  getMyGoogleChatConfig,
  updateMyGoogleChatConfig,
} from "../../../../services/apiService";

const Field = ({ label, children }) => (
  <label className="flex flex-col gap-1 text-sm text-blue-900">
    <span className="font-medium">{label}</span>
    {children}
  </label>
);

export default function GoogleChatTab() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [cfg, setCfg] = useState({
    enabled: false,
    webhookUrl: "",
    spaceId: "",
    dailySummaryEnabled: false,
    dailySummaryTime: "18:00",
    dailySummaryWeekdays: [1],
    dailySummaryMention: "",
  });
  const [feedback, setFeedback] = useState(null);

  const WEEKDAYS = [
    { id: 1, label: "Seg" },
    { id: 2, label: "Ter" },
    { id: 3, label: "Qua" },
    { id: 4, label: "Qui" },
    { id: 5, label: "Sex" },
    { id: 6, label: "Sáb" },
    { id: 7, label: "Dom" },
  ];

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getMyGoogleChatConfig();
        if (!cancelled) {
          setCfg({
            enabled: !!data.enabled,
            webhookUrl: data.webhookUrl || "",
            spaceId: data.spaceId || "",
            dailySummaryEnabled: !!data.dailySummaryEnabled,
            dailySummaryTime: data.dailySummaryTime || "18:00",
            dailySummaryWeekdays: Array.isArray(data.dailySummaryWeekdays)
              ? [...data.dailySummaryWeekdays].sort((a, b) => a - b)
              : [1],
            dailySummaryMention: data.dailySummaryMention || "",
          });
        }
      } catch (e) {
        if (!cancelled) {
          setFeedback({ type: "error", msg: e.message });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = async (overrides = {}) => {
    setSaving(true);
    setFeedback(null);
    try {
      const normalizedUrl =
        typeof cfg.webhookUrl === "string" ? cfg.webhookUrl.trim() : "";
      const normalizedSpaceId =
        typeof cfg.spaceId === "string" ? cfg.spaceId.trim() : "";
      const payload = {
        enabled: cfg.enabled,
        webhookUrl: normalizedUrl,
        spaceId: normalizedSpaceId,
        dailySummaryEnabled: cfg.dailySummaryEnabled,
        dailySummaryTime: cfg.dailySummaryTime,
        dailySummaryWeekdays: cfg.dailySummaryWeekdays,
        dailySummaryMention: cfg.dailySummaryMention,
        ...overrides,
      };
      const resp = await updateMyGoogleChatConfig(payload);
      setCfg({
        enabled: !!resp.enabled,
        webhookUrl: (resp.webhookUrl || "").trim(),
        spaceId: (resp.spaceId || "").trim(),
        dailySummaryEnabled: !!resp.dailySummaryEnabled,
        dailySummaryTime: resp.dailySummaryTime || "18:00",
        dailySummaryWeekdays: Array.isArray(resp.dailySummaryWeekdays)
          ? [...resp.dailySummaryWeekdays].sort((a, b) => a - b)
          : [1],
        dailySummaryMention: resp.dailySummaryMention || "",
      });
      setFeedback({ type: "success", msg: "Configuração salva." });
    } catch (e) {
      setFeedback({ type: "error", msg: e.message });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = () => {
    const nextEnabled = !cfg.enabled;
    setCfg((current) => ({
      ...current,
      enabled: nextEnabled,
      // Quando desativar a integração, também desativa o resumo automático
      dailySummaryEnabled: nextEnabled ? current.dailySummaryEnabled : false,
    }));
    persist({
      enabled: nextEnabled,
      dailySummaryEnabled: nextEnabled ? cfg.dailySummaryEnabled : false,
    });
  };

  const toggleWeekday = (id) => {
    setCfg((current) => {
      const set = new Set(current.dailySummaryWeekdays || []);
      if (set.has(id)) {
        set.delete(id);
      } else {
        set.add(id);
      }
      const ordered = Array.from(set).sort((a, b) => a - b);
      return {
        ...current,
        dailySummaryWeekdays: ordered.length ? ordered : [],
      };
    });
  };

  const handleSummaryToggle = () => {
    // Não permite ativar se a integração estiver desativada
    if (!cfg.enabled) {
      setFeedback({
        type: "error",
        msg: "Ative a integração do Google Chat primeiro.",
      });
      return;
    }

    // Não permite ativar se não houver webhook nem spaceId
    if (!cfg.webhookUrl && !cfg.spaceId) {
      setFeedback({
        type: "error",
        msg: "Configure um Webhook URL ou Space ID antes de ativar o resumo automático.",
      });
      return;
    }

    const next = !cfg.dailySummaryEnabled;
    const nextWeekdays =
      cfg.dailySummaryWeekdays && cfg.dailySummaryWeekdays.length
        ? cfg.dailySummaryWeekdays
        : [1];
    setCfg((current) => ({
      ...current,
      dailySummaryEnabled: next,
      dailySummaryWeekdays: next ? nextWeekdays : current.dailySummaryWeekdays,
    }));
    persist({
      dailySummaryEnabled: next,
      dailySummaryWeekdays: next ? nextWeekdays : cfg.dailySummaryWeekdays,
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    persist();
  };

  const handleTestAPI = async () => {
    setTesting(true);
    setFeedback(null);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin/test-google-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      // Verificar se a resposta é JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Resposta inválida do servidor. Verifique os logs.");
      }

      const data = await response.json();

      if (response.ok && data.success) {
        setFeedback({
          type: "success",
          msg: "✅ Mensagem de teste enviada! Verifique o Google Chat.",
        });
      } else {
        setFeedback({
          type: "error",
          msg: data.message || "Erro ao enviar mensagem de teste.",
        });
      }
    } catch (error) {
      setFeedback({
        type: "error",
        msg: "Erro ao testar API: " + error.message,
      });
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 flex items-center gap-3 text-blue-800">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-b-transparent border-blue-500" />
        <span>Carregando integração...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-blue-900">
          Integração Google Chat
        </h2>
        <p className="text-sm text-blue-800/80 max-w-2xl">
          Envie notificações de novos agendamentos para uma sala do Google Chat
          usando um webhook.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5 max-w-xl">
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
            >
              {cfg.enabled ? "Ativada" : "Desativada"}
            </button>
            <span className="text-xs text-blue-700">
              {cfg.enabled
                ? "Mensagens serão enviadas para o webhook configurado."
                : "Nenhuma mensagem será enviada."}
            </span>
          </div>
        </Field>

        <Field label="Webhook URL">
          <input
            type="url"
            required={cfg.enabled}
            className="border rounded px-3 py-2 text-sm w-full"
            placeholder="https://chat.googleapis.com/v1/spaces/..."
            value={cfg.webhookUrl}
            onChange={(e) =>
              setCfg((current) => ({
                ...current,
                webhookUrl: e.target.value,
              }))
            }
          />
          <span className="text-xs text-blue-700 mt-1">
            Use um webhook de sala do Google Chat. Usado para notificações
            básicas (sem menções).
          </span>
        </Field>

        <Field label="Space ID (para menções reais)">
          <div className="flex gap-2">
            <input
              type="text"
              className="border rounded px-3 py-2 text-sm w-full"
              placeholder="spaces/AAAA..."
              value={cfg.spaceId}
              onChange={(e) =>
                setCfg((current) => ({
                  ...current,
                  spaceId: e.target.value,
                }))
              }
            />
            {cfg.spaceId && (
              <button
                type="button"
                onClick={() => {
                  setCfg((current) => ({ ...current, spaceId: "" }));
                  persist({ spaceId: "" });
                }}
                className="px-3 py-2 rounded text-xs font-medium border border-red-200 text-red-700 hover:bg-red-50 whitespace-nowrap"
              >
                Limpar
              </button>
            )}
          </div>
          <span className="text-xs text-blue-700 mt-1">
            ID do espaço para usar Google Chat API com menções reais (@usuário).
            Encontre na URL: https://chat.google.com/room/AAQA0ncA5xM →
            spaces/AAQA0ncA5xM
          </span>
          {cfg.spaceId && (
            <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
              <span className="text-xs text-green-800">
                ✅ Configurado: <strong>{cfg.spaceId}</strong>
              </span>
            </div>
          )}
        </Field>

        <div
          className={`space-y-3 border rounded px-4 py-4 ${
            cfg.enabled ? "bg-blue-50/50" : "bg-gray-100/50"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3
                className={`text-sm font-semibold ${
                  cfg.enabled ? "text-blue-900" : "text-gray-500"
                }`}
              >
                Resumo automático do dia seguinte
              </h3>
              <p
                className={`text-xs ${
                  cfg.enabled ? "text-blue-700" : "text-gray-500"
                }`}
              >
                {cfg.enabled
                  ? `Envia às ${
                      cfg.dailySummaryTime || "18:00"
                    } as reuniões do dia seguinte nos dias selecionados.`
                  : "Ative a integração do Google Chat para usar esta funcionalidade."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSummaryToggle}
              disabled={!cfg.enabled || (!cfg.webhookUrl && !cfg.spaceId)}
              className={`px-3 py-2 rounded text-xs font-medium border transition-colors ${
                cfg.dailySummaryEnabled
                  ? "bg-green-600 text-white border-green-600"
                  : "bg-white text-blue-700 border-blue-300"
              } disabled:bg-gray-200 disabled:text-gray-500 disabled:border-gray-300 disabled:cursor-not-allowed`}
              title={
                !cfg.enabled
                  ? "Ative a integração primeiro"
                  : !cfg.webhookUrl && !cfg.spaceId
                  ? "Configure um Webhook ou Space ID primeiro"
                  : ""
              }
            >
              {cfg.dailySummaryEnabled ? "Ativo" : "Inativo"}
            </button>
          </div>

          {!cfg.enabled && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-xs text-yellow-800">
                ⚠️ <strong>Integração desativada:</strong> Ative a integração do
                Google Chat acima para poder configurar o resumo automático.
              </p>
            </div>
          )}

          {cfg.enabled && !cfg.webhookUrl && !cfg.spaceId && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-xs text-yellow-800">
                ⚠️ <strong>Webhook não configurado:</strong> Configure um
                Webhook URL ou Space ID acima para ativar o resumo automático.
              </p>
            </div>
          )}

          {cfg.dailySummaryEnabled && (
            <div className="space-y-3">
              <Field label="Horário de disparo (HH:mm)">
                <input
                  type="time"
                  value={cfg.dailySummaryTime}
                  onChange={(e) =>
                    setCfg((current) => ({
                      ...current,
                      dailySummaryTime: e.target.value,
                    }))
                  }
                  className="border rounded px-3 py-2 text-sm w-32"
                  required
                />
              </Field>

              <Field label="Dias da semana">
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map((day) => {
                    const active = cfg.dailySummaryWeekdays.includes(day.id);
                    return (
                      <button
                        type="button"
                        key={day.id}
                        onClick={() => toggleWeekday(day.id)}
                        className={`px-2 py-1 rounded text-xs font-medium border transition-colors ${
                          active
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-blue-700 border-blue-200"
                        }`}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs text-blue-700">
                  Se nenhum dia estiver selecionado, nada será enviado.
                </span>
              </Field>

              <Field label="Menção (opcional)">
                <input
                  type="text"
                  value={cfg.dailySummaryMention}
                  onChange={(e) =>
                    setCfg((current) => ({
                      ...current,
                      dailySummaryMention: e.target.value,
                    }))
                  }
                  className="border rounded px-3 py-2 text-sm w-full"
                  placeholder="Ex.: @Maria"
                />
                <span className="text-xs text-blue-700">
                  Informe como deseja mencionar o responsável (ex.: `@Maria`).
                </span>
              </Field>
            </div>
          )}
        </div>

        <div className="flex gap-3 flex-wrap">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-md text-sm font-medium shadow border border-transparent bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
          >
            {saving ? "Salvando..." : "Salvar alterações"}
          </button>

          {cfg.spaceId && (
            <button
              type="button"
              onClick={handleTestAPI}
              disabled={testing}
              className="px-4 py-2 rounded-md text-sm font-medium shadow border border-green-600 text-green-700 hover:bg-green-50 disabled:bg-gray-200 disabled:cursor-not-allowed"
            >
              {testing ? "Testando..." : "🧪 Testar Google Chat API"}
            </button>
          )}

          {cfg.webhookUrl && (
            <button
              type="button"
              onClick={() => persist({ webhookUrl: "" })}
              className="px-4 py-2 rounded-md text-sm font-medium shadow border border-red-200 text-red-700 hover:bg-red-50"
            >
              Remover webhook
            </button>
          )}
        </div>

        {feedback && (
          <p
            className={`text-sm ${
              feedback.type === "success" ? "text-green-600" : "text-red-600"
            }`}
          >
            {feedback.msg}
          </p>
        )}
      </form>
    </div>
  );
}
