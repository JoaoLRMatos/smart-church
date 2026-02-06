import React from "react";

function ShareLinkCard({ slug }) {
  const schedulingLink = `${window.location.origin}/c/${slug}`;
  const calendarLink = `${window.location.origin}/public/${slug}/roster-calendar`;

  return (
    <div className="space-y-4">
      {/* Link de Agendamento */}
      <div
        className="rounded-2xl p-5 flex flex-col md:flex-row items-center gap-4 shadow"
        style={{
          background: "linear-gradient(90deg, #5170ff 0%, #0cc0df 100%)",
          border: "2px solid #1801ad",
        }}
      >
        <div className="flex-1">
          <p className="text-sm mb-1 font-medium" style={{ color: "#fff" }}>
            Seu link de agendamento:
          </p>
          <input
            type="text"
            readOnly
            value={schedulingLink}
            className="flex-1 px-3 py-2 border rounded-md bg-white text-sm w-full md:w-auto"
          />
        </div>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(schedulingLink)}
          style={{ background: "#1801ad", color: "#fff" }}
          className="px-3 py-2 text-sm rounded-md hover:opacity-90 flex items-center gap-2 transition-all"
        >
          Copiar
        </button>
      </div>

      {/* Link do Calendário Público */}
      <div
        className="rounded-2xl p-5 flex flex-col md:flex-row items-center gap-4 shadow"
        style={{
          background: "linear-gradient(90deg, #10b981 0%, #059669 100%)",
          border: "2px solid #047857",
        }}
      >
        <div className="flex-1">
          <p className="text-sm mb-1 font-medium" style={{ color: "#fff" }}>
            Seu link do calendário público:
          </p>
          <input
            type="text"
            readOnly
            value={calendarLink}
            className="flex-1 px-3 py-2 border rounded-md bg-white text-sm w-full md:w-auto"
          />
        </div>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(calendarLink)}
          style={{ background: "#047857", color: "#fff" }}
          className="px-3 py-2 text-sm rounded-md hover:opacity-90 flex items-center gap-2 transition-all"
        >
          Copiar
        </button>
      </div>
    </div>
  );
}

export default ShareLinkCard;
