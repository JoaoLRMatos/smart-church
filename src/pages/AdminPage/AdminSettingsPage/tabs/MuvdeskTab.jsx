import React, { useEffect, useState } from "react";
import {
  getMyMuvdeskConfig,
  updateMyMuvdeskConfig,
  testMyMuvdesk,
} from "../../../../services/apiService";

const Field = ({ label, children }) => (
  <label className="flex flex-col gap-1 text-sm text-blue-900">
    <span className="font-medium">{label}</span>
    {children}
  </label>
);

export default function MuvdeskTab() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [cfg, setCfg] = useState({
    enabled: false,
    defaultDepartmentId: "",
    defaultStatus: "open",
    hasToken: false,
  });
  const [tokenInput, setTokenInput] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getMyMuvdeskConfig();
        if (!cancelled) {
          setCfg(data);
        }
      } catch (e) {
        if (!cancelled) setFeedback({ type: "error", msg: e.message });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (overrides = {}) => {
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        enabled: cfg.enabled,
        defaultDepartmentId: cfg.defaultDepartmentId || null,
        defaultStatus: cfg.defaultStatus || "open",
        token: tokenInput ? tokenInput : undefined,
        ...overrides,
      };
      const resp = await updateMyMuvdeskConfig(payload);
      // Atualiza estado com retorno do servidor (garante consistência)
      setCfg((c) => ({
        ...c,
        enabled: resp.enabled,
        hasToken: resp.hasToken,
        defaultDepartmentId: resp.defaultDepartmentId || "",
        defaultStatus: resp.defaultStatus || "open",
      }));
      if (tokenInput) setTokenInput("");
      setFeedback({ type: "success", msg: "Configuração salva." });
    } catch (e) {
      setFeedback({ type: "error", msg: e.message });
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = async () => {
    const newEnabled = !cfg.enabled;
    setCfg((c) => ({ ...c, enabled: newEnabled }));
    // persiste imediatamente usando o novo valor explícito
    handleSave({ enabled: newEnabled });
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const r = await testMyMuvdesk();
      setTestResult(r);
    } catch (e) {
      setTestResult({ success: false, error: e.message });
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
          Integração Muvdesk
        </h2>
        <p className="text-sm text-blue-800/80 max-w-2xl">
          Configure o envio automático de tickets ao criar novos agendamentos.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <Field label="Ativar Integração">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleEnabled}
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
                  ? "Tickets serão criados para novos agendamentos."
                  : "Nenhum ticket será criado."}
              </span>
            </div>
          </Field>
          <Field label="Departamento (ID opcional)">
            <input
              type="text"
              className="border rounded px-3 py-2 text-sm w-full"
              value={cfg.defaultDepartmentId || ""}
              onChange={(e) =>
                setCfg((c) => ({ ...c, defaultDepartmentId: e.target.value }))
              }
              placeholder="Ex: 123"
            />
          </Field>
          <Field label="Status padrão do ticket">
            <input
              type="text"
              className="border rounded px-3 py-2 text-sm w-full"
              value={cfg.defaultStatus || "open"}
              onChange={(e) =>
                setCfg((c) => ({ ...c, defaultStatus: e.target.value }))
              }
              placeholder="open"
            />
          </Field>
          <Field label="Token (não exibido após salvar)">
            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-end">
              <input
                type="password"
                className="border rounded px-3 py-2 text-sm w-full disabled:bg-gray-100 disabled:text-gray-500"
                placeholder={
                  cfg.hasToken ? "Token cadastrado" : "Informe o token"
                }
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                disabled={cfg.hasToken}
              />
              {!cfg.hasToken && (
                <button
                  type="button"
                  disabled={!tokenInput}
                  onClick={handleSave}
                  className="px-4 py-2 rounded-md text-sm font-medium shadow disabled:opacity-60 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Salvar Token
                </button>
              )}
              {cfg.hasToken && (
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Remover token Muvdesk? Integração deixará de funcionar até novo cadastro."
                      )
                    ) {
                      handleSave({ token: "" });
                    }
                  }}
                  className="px-4 py-2 rounded-md text-sm font-medium shadow bg-red-600 hover:bg-red-700 text-white"
                >
                  Resetar Token
                </button>
              )}
            </div>
            <p className="text-[11px] text-blue-700">
              {cfg.hasToken
                ? "Token protegido. Contate o suporte para substituição."
                : "O token é armazenado com segurança no servidor."}
            </p>
          </Field>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 rounded-md text-sm font-medium shadow bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {saving ? "Salvando..." : "Salvar Configuração"}
          </button>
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
        </div>
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-blue-900">Teste</h3>
          <p className="text-xs text-blue-800/80">
            Verifica se o token e permissões permitem acessar o endpoint de
            departamentos.
          </p>
          <button
            type="button"
            onClick={handleTest}
            disabled={testing}
            className="px-4 py-2 rounded-md text-sm font-medium shadow bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
          >
            {testing ? "Testando..." : "Executar Teste"}
          </button>
          {testResult && (
            <pre className="text-[11px] bg-blue-50 border border-blue-100 rounded p-2 max-h-64 overflow-auto whitespace-pre-wrap">
              {JSON.stringify(testResult, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
