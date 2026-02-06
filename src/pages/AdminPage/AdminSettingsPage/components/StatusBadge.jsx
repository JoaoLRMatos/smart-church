import React from "react";

function StatusBadge({ status, loading }) {
  let text = "Indefinido";
  let cls = "bg-gray-200 text-gray-700";
  if (loading) {
    text = "Carregando";
    cls = "bg-indigo-100 text-indigo-600 animate-pulse";
  } else {
    switch (status) {
      case "connected":
      case "open":
        text = "Conectado";
        cls = "bg-emerald-100 text-emerald-700";
        break;
      case "qr":
        text = "QR aguardando";
        cls = "bg-yellow-100 text-yellow-700";
        break;
      case "connecting":
        text = "Conectando";
        cls = "bg-blue-100 text-blue-700";
        break;
      case "disconnected":
        text = "Desconectado";
        cls = "bg-red-100 text-red-700";
        break;
      case "none":
      case null:
        text = "Não iniciado";
        cls = "bg-gray-200 text-gray-700";
        break;
      default:
        text = status;
        cls = "bg-gray-100 text-gray-600";
    }
  }
  return (
    <span
      className={`px-3 py-1 text-xs font-medium rounded-full border ${cls}`}
    >
      {text}
    </span>
  );
}

export default StatusBadge;
