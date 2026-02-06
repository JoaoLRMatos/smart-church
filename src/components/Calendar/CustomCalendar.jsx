import React from "react";
import { Calendar as ShadcnCalendar } from "@/components/ui/calendar";
import { isSaturday, isSunday, isBefore, startOfToday } from "date-fns";
const today = startOfToday();

const CustomCalendar = ({ selectedDate, onDateChange, locale = "pt" }) => {
  // Escolhe locale do date-fns para o calendário
  const dfLocale = locale === "es" ? es : ptBR;
  return (
    <div className="w-full flex justify-center">
      <div className="w-full flex justify-center">
        <div className="w-full mx-auto max-w-[260px] sm:max-w-[320px] md:max-w-[360px]">
          <ShadcnCalendar
            mode="single"
            selected={selectedDate}
            onSelect={onDateChange}
            initialFocus
            locale={dfLocale}
            weekStartsOn={0}
            disabled={(date) =>
              isSaturday(date) || isSunday(date) || isBefore(date, today)
            }
            className="bg-white shadow-lg shadow-blue-400/20 rounded-xl p-2 sm:p-3 md:p-4 transform scale-[0.95] sm:scale-100 origin-center mx-auto"
          />
        </div>
      </div>
    </div>
  );
};

// Precisamos importar o locale do date-fns que o shadcn/ui usa por baixo dos panos
import { ptBR, es } from "date-fns/locale";

export default CustomCalendar;
