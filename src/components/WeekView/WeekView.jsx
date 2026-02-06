// src/components/WeekView/WeekView.jsx
import React from "react";
import TimeSlotButton from "../TimeSlotButton/TimeSlotButton";

// Função auxiliar para definir as classes de visibilidade de cada coluna
// Ajustada para mostrar 2 dias em telas Xs (mobile), 3 em sm, 4 em md e 7 em lg
const getDayColumnClasses = (index) => {
  // O primeiro dia sempre é visível
  if (index === 0) return "block";
  // Mostrar o segundo dia também em telas Xs (mobile)
  if (index === 1) return "block";
  // O terceiro dia aparece em telas 'sm' (>=640px)
  if (index === 2) return "hidden sm:block";
  // O quarto dia aparece em telas 'md' (>=768px)
  if (index === 3) return "hidden md:block";
  // Os dias restantes aparecem apenas em telas 'lg' (>=1024px) ou maiores
  if (index > 3) return "hidden lg:block";
};

const WeekView = ({ schedule, onSlotClick, locale = "pt", userTimezone }) => {
  return (
    // O grid agora sempre tenta ter 7 colunas, mas as colunas individuais se escondem
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-x-4 gap-y-6">
      {schedule.map(({ date, slots }, index) => (
        // Aplicamos as classes de visibilidade aqui
        <div
          key={date.toISOString()}
          className={`text-center ${getDayColumnClasses(index)}`}
        >
          <p className="font-semibold text-sm uppercase text-gray-500">
            {date.toLocaleDateString(locale === "es" ? "es-ES" : "pt-BR", {
              weekday: "short",
            })}
          </p>
          <p className="font-bold text-lg text-gray-800 mb-2">
            {date.getDate()}
          </p>
          <div className="flex flex-col items-center">
            {slots.length > 0 ? (
              slots.map((slot) => (
                <TimeSlotButton
                  key={slot.id}
                  slot={slot}
                  onSlotClick={onSlotClick}
                  userTimezone={userTimezone}
                />
              ))
            ) : (
              <p className="text-gray-400 py-2">—</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default WeekView;
