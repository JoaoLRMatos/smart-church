import React from "react";

// O componente agora recebe uma função 'onClose'
const ScheduleCreated = ({ attendeeEmail, onClose }) => {
  return (
    <div
      role="alert"
      className="fixed top-8 left-1/2 -translate-x-1/2 z-50 min-w-[320px] max-w-md px-6 py-5 rounded-2xl shadow-2xl flex items-center gap-4 bg-gradient-to-br from-green-100 to-cyan-100 border border-green-200 animate-fade-in-up"
      style={{ boxShadow: "0 8px 32px 0 rgba(34,197,94,0.15)" }}
    >
      <div className="flex-shrink-0 text-green-600">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="h-10 w-10 drop-shadow"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <div className="flex-1">
        <strong className="block font-bold text-green-900 text-lg">
          Agendamento Confirmado!
        </strong>
        <p className="mt-1 text-base text-green-800 font-medium">
          Um e-mail de confirmação foi enviado para{" "}
          <span className="underline underline-offset-2">{attendeeEmail}</span>.
        </p>
      </div>
      <button
        onClick={onClose}
        className="rounded-full p-2 text-green-700 bg-green-200/60 hover:bg-green-300 transition shadow"
        title="Fechar alerta"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
};

export default ScheduleCreated;
