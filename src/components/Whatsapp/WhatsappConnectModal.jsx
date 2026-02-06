import React, { useEffect, useState, useCallback, useRef } from "react";
import { FiX, FiRefreshCw, FiSmartphone, FiGrid } from "react-icons/fi";
import { waGetQrJson, waRequestPairingCode } from "../../services/apiService";

// Modal reutilizável para conexão WhatsApp via QR ou Pairing Code
export default function WhatsappConnectModal({ clientId, onClose }) {
  const [data, setData] = useState(null); // {status, hasQr, qrImage}
  const [initialLoading, setInitialLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [auto, setAuto] = useState(true);
  const lastQrRef = useRef(null);
  const pollIntervalMs = 5500; // intervalo de atualização automática

  // Pairing code state
  const [mode, setMode] = useState("qr"); // "qr" | "pairing"
  const [phoneNumber, setPhoneNumber] = useState("");
  const [pairingCode, setPairingCode] = useState(null);
  const [requestingCode, setRequestingCode] = useState(false);

  const safeUpdate = useCallback(
    (incoming) => {
      const changed =
        !data ||
        data.status !== incoming.status ||
        data.hasQr !== incoming.hasQr ||
        (incoming.qrImage && incoming.qrImage !== lastQrRef.current);
      if (changed) {
        if (incoming.qrImage) lastQrRef.current = incoming.qrImage;
        setData(incoming);
      }
    },
    [data]
  );

  const load = useCallback(
    async (opts = { initial: false }) => {
      if (!clientId) return;
      if (opts.initial) setInitialLoading(true);
      else setRefreshing(true);
      if (opts.initial) setError(null);
      try {
        const res = await waGetQrJson(clientId);
        safeUpdate(res);
      } catch (e) {
        setError(e.message);
      } finally {
        if (opts.initial) setInitialLoading(false);
        else setRefreshing(false);
      }
    },
    [clientId, safeUpdate]
  );

  // Primeira carga
  useEffect(() => {
    load({ initial: true });
  }, [load]);

  // Poll contínuo usando setInterval enquanto não conectado
  useEffect(() => {
    if (!auto) return;
    if (!data || (data.status !== "connected" && data.status !== "open")) {
      const id = setInterval(() => {
        load({ initial: false });
      }, pollIntervalMs);
      return () => clearInterval(id);
    }
  }, [auto, data, load]);

  const handleRequestPairingCode = async () => {
    if (!phoneNumber.trim()) {
      setError("Por favor, insira um número de telefone");
      return;
    }
    setRequestingCode(true);
    setError(null);
    setPairingCode(null);
    try {
      const res = await waRequestPairingCode(clientId, phoneNumber);
      setPairingCode(res.code);
      safeUpdate(res); // Update status
      // Start polling for connection
      setAuto(true);
    } catch (e) {
      setError(e.message || "Falha ao solicitar código");
    } finally {
      setRequestingCode(false);
    }
  };

  const connected =
    data && (data.status === "open" || data.status === "connected");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg mx-auto bg-white rounded-lg shadow-lg border p-6 space-y-4 animate-fade-in">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#1801ad]">
            Conectar WhatsApp ({clientId})
          </h2>
          <button onClick={onClose} className="p-2 rounded hover:bg-slate-100">
            <FiX />
          </button>
        </div>
        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded">
            {error}
          </div>
        )}
        {/* Mode Toggle */}
        {!connected && (
          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
            <button
              onClick={() => setMode("qr")}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition ${
                mode === "qr"
                  ? "bg-white text-indigo-600 shadow"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FiGrid /> QR Code
            </button>
            <button
              onClick={() => setMode("pairing")}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition ${
                mode === "pairing"
                  ? "bg-white text-indigo-600 shadow"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FiSmartphone /> Código de Pareamento
            </button>
          </div>
        )}

        {/* Aviso de riscos */}
        <div className="rounded-md border border-amber-300 bg-amber-50 text-amber-900 p-3 text-xs">
          <strong className="block mb-1">Atenção:</strong>
          Uso via {mode === "qr" ? "QR" : "código de pareamento"} (não-oficial)
          pode acarretar restrições/bloqueio do número pelo WhatsApp. Prefira
          número dedicado, evite disparos em massa e priorize mensagens
          esperadas pelos destinatários. Para produção ou alto volume, considere
          soluções oficiais/partners.
        </div>

        <div className="flex flex-col items-center gap-4">
          {initialLoading && (
            <div className="text-indigo-600 flex items-center gap-2 text-sm">
              <FiRefreshCw className="animate-spin" /> Carregando...
            </div>
          )}

          {/* QR Mode */}
          {!initialLoading && mode === "qr" && data && !connected && (
            <>
              {data.qrImage ? (
                <div className="relative">
                  <img
                    src={data.qrImage}
                    alt="QR Code"
                    className="w-64 h-64 object-contain border-4 border-[#1801ad] rounded-lg bg-white shadow transition-opacity duration-300"
                  />
                  {refreshing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/60 rounded-lg">
                      <FiRefreshCw className="animate-spin text-indigo-600" />
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-slate-500 text-sm">
                  QR ainda não disponível. Aguarde...
                </div>
              )}
              <p className="text-xs text-slate-600 text-center max-w-xs">
                Abra o WhatsApp &gt; Menu (⋮) ou Configurações &gt; Dispositivos
                Conectados &gt; Conectar Aparelho e escaneie o QR. O QR se
                atualiza periodicamente.
              </p>
            </>
          )}

          {/* Pairing Code Mode */}
          {!initialLoading && mode === "pairing" && !connected && (
            <div className="w-full space-y-4">
              {!pairingCode ? (
                <>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Número do WhatsApp (com DDI)
                    </label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Ex: 5511999998888"
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                      disabled={requestingCode}
                    />
                    <p className="text-xs text-slate-500">
                      Apenas números (inclua código do país, ex: 55 para Brasil)
                    </p>
                  </div>
                  <button
                    onClick={handleRequestPairingCode}
                    disabled={requestingCode || !phoneNumber.trim()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    {requestingCode ? (
                      <>
                        <FiRefreshCw className="animate-spin" /> Solicitando...
                      </>
                    ) : (
                      <>
                        <FiSmartphone /> Solicitar Código
                      </>
                    )}
                  </button>
                </>
              ) : (
                <div className="text-center space-y-4">
                  <div className="space-y-2">
                    <p className="text-sm text-slate-600">
                      Seu código de pareamento:
                    </p>
                    <div className="text-4xl font-bold text-indigo-600 tracking-wider font-mono bg-indigo-50 py-4 px-6 rounded-lg border-2 border-indigo-200">
                      {pairingCode}
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 space-y-2 bg-slate-50 p-3 rounded-lg">
                    <p className="font-medium">Como usar:</p>
                    <ol className="list-decimal list-inside space-y-1 text-left">
                      <li>Abra o WhatsApp no seu celular</li>
                      <li>Vá em Configurações &gt; Dispositivos Conectados</li>
                      <li>Toque em "Conectar Aparelho"</li>
                      <li>Selecione "Conectar com código"</li>
                      <li>Digite o código acima</li>
                    </ol>
                  </div>
                  {refreshing && (
                    <div className="text-indigo-600 flex items-center justify-center gap-2 text-sm">
                      <FiRefreshCw className="animate-spin" /> Aguardando
                      conexão...
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {connected && (
            <div className="text-center space-y-2">
              <div className="text-emerald-600 font-semibold text-lg">
                Dispositivo Conectado!
              </div>
              <p className="text-sm text-slate-600">
                Você já pode fechar este modal.
              </p>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-2 text-xs">
            {mode === "qr" && (
              <>
                <label className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={auto}
                    onChange={(e) => setAuto(e.target.checked)}
                  />{" "}
                  Auto atualizar
                </label>
                <button
                  onClick={() => load({ initial: false })}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border text-xs hover:bg-slate-50 disabled:opacity-50"
                  disabled={refreshing}
                >
                  <FiRefreshCw className={refreshing ? "animate-spin" : ""} />
                  {refreshing ? "Atualizando" : "Atualizar agora"}
                </button>
              </>
            )}
            {mode === "pairing" && pairingCode && (
              <button
                onClick={() => {
                  setPairingCode(null);
                  setPhoneNumber("");
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border text-xs hover:bg-slate-50"
              >
                Solicitar Novo Código
              </button>
            )}
          </div>
          {!connected && (
            <div className="text-xs text-slate-500">
              Status: {data?.status || "..."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
