// src/components/TimeSlotButton/TimeSlotButton.jsx
import React from "react";
// 1. Importa o componente Button do shadcn/ui
import { Button } from "@/components/ui/button";

const TimeSlotButton = ({ slot, onSlotClick, userTimezone }) => {
  if (!slot.start?.dateTime) return null;

  const dateObj = new Date(slot.start.dateTime);
  // Se userTimezone está definido, usa ele; senão, usa America/Sao_Paulo (GMT-3)
  const timezone = userTimezone || "America/Sao_Paulo";

  // Horário curto adaptável: em telas muito pequenas mostramos HH:mm sem espaço
  const timeBR = dateObj.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: timezone,
  });
  const timeAmPm = dateObj.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: timezone,
  });
  const time = timeAmPm; // Exibir formato AM/PM conforme solicitado

  return (
    // 3. Usamos o componente Button do shadcn com suas variantes
    <Button
      variant="outline"
      className="w-full mb-2 border-[#5170ff]/60 text-[#1801ad] hover:bg-[#5170ff] hover:text-white text-[11px] sm:text-sm py-1.5 sm:py-2 h-auto tracking-wide rounded-full shadow-sm hover:shadow transition-colors"
      onClick={() => onSlotClick(slot)}
      title={timeBR} // Tooltip em 24h para clareza
    >
      {time}
    </Button>
  );
};

export default TimeSlotButton;
