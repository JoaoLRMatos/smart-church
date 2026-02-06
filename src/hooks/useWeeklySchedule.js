// src/hooks/useWeeklySchedule.js
import { useState, useEffect } from "react";
import { getAvailableSlots } from "../services/apiService";
import { getNextSevenDays } from "../utils/dateUtils";

// Adiciona o parâmetro opcional refreshTrigger para forçar atualização
export const useWeeklySchedule = (slug, selectedDate, refreshTrigger = 0) => {
  const [weeklySchedule, setWeeklySchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      setWeeklySchedule([]);
      return;
    }

    let isMounted = true;
    let intervalId;

    const fetchAndProcessSlots = async () => {
      try {
        if (!isMounted) return;
        setLoading(true);
        setError(null);
        const allAvailableSlots = await getAvailableSlots(slug);
        const weekDates = getNextSevenDays(selectedDate);
        const schedule = weekDates.map((date) => {
          const slotsForDay = allAvailableSlots.filter(
            (slot) =>
              new Date(slot.start.dateTime).toDateString() ===
              date.toDateString()
          );
          return { date, slots: slotsForDay };
        });
        if (isMounted) setWeeklySchedule(schedule);
      } catch {
        if (isMounted)
          setError("Não foi possível carregar os horários disponíveis.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAndProcessSlots();
    intervalId = setInterval(fetchAndProcessSlots, 30000); // 30 segundos

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [slug, selectedDate, refreshTrigger]);

  return { weeklySchedule, loading, error };
};
