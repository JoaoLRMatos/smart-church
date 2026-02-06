import React, { useEffect } from "react";
import { FaCheckCircle, FaExclamationCircle, FaTimes } from "react-icons/fa";

const Toast = ({ type = "success", message, onClose, duration = 3500 }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose && onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div
      className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 min-w-[280px] max-w-xs px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 text-white animate-fade-in-up transition-all
        ${type === "success" ? "bg-green-600" : "bg-red-600"}
      `}
      role="alert"
    >
      {type === "success" ? (
        <FaCheckCircle className="text-2xl" />
      ) : (
        <FaExclamationCircle className="text-2xl" />
      )}
      <span className="flex-1 font-medium">{message}</span>
      <button
        onClick={onClose}
        className="ml-2 p-1 rounded hover:bg-white/20 focus:outline-none"
        aria-label="Fechar alerta"
      >
        <FaTimes />
      </button>
    </div>
  );
};

export default Toast;
