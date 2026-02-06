import React, { useEffect, useState, useRef } from "react";

const API_URL = import.meta.env.VITE_WHATSAPP_API_URL || "";

const WhatsappQrCode = ({ clientId }) => {
  const [qrHtml, setQrHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!clientId) return;
    setLoading(true);
    setError(null);
    setQrHtml("");

    // let connected = false;

    const fetchQr = () => {
      fetch(`${API_URL}/whatsapp/qr/${clientId}`)
        .then(async (res) => {
          if (!res.ok) throw new Error("Erro ao buscar QR Code");
          const html = await res.text();
          console.log("QR HTML recebido:", html); // Log para debug
          setQrHtml(html);
          setError(null); // Sempre limpa o erro ao receber resposta válida
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
    };

    fetchQr();
    intervalRef.current = setInterval(() => {
      fetchQr(); // Sempre busca, não depende de variável local
    }, 2000);

    return () => clearInterval(intervalRef.current);
  }, [clientId]);

  if (!clientId) return <div>Cliente não selecionado.</div>;
  if (loading) return <div>Carregando QR Code...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  // Remove o texto vindo do backend e exibe só o QR Code
  let qrImgHtml = "";
  if (qrHtml) {
    // Extrai apenas a tag <img ...> do HTML retornado
    const match = qrHtml.match(/<img[^>]*src=['"]([^'"]+)['"][^>]*>/i);
    if (match) {
      qrImgHtml = `<img src='${match[1]}' alt='QR Code' style='border:2px solid #333;padding:10px;border-radius:10px;max-width:300px;' />`;
    }
  }

  return (
    <div className="w-full flex flex-col items-center justify-center">
      <h2 className="text-lg font-semibold mb-4 text-[#25D366]">
        Conecte seu WhatsApp
      </h2>
      {qrImgHtml ? (
        <div
          className="flex justify-center items-center"
          dangerouslySetInnerHTML={{ __html: qrImgHtml }}
        />
      ) : (
        <div className="text-center text-gray-500">Carregando QR Code...</div>
      )}
    </div>
  );
};

export default WhatsappQrCode;
