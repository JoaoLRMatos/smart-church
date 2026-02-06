import React, { useEffect, useState } from "react";
import {
  listAvailabilitySlots,
  listGoogleCalendarEvents,
  getMyTenantSettings,
} from "../../../services/apiService";
import { startOfWeek, endOfWeek } from "date-fns";
import WeekView from "./components/WeekView";
import SlotModal from "./components/SlotModal";

export default function CalendarFullScreenPage() {
  const [availabilitySource, setAvailabilitySource] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [currentRange, setCurrentRange] = useState(() => {
    const now = new Date();
    return {
      from: startOfWeek(now, { weekStartsOn: 1 }),
      to: endOfWeek(now, { weekStartsOn: 1 }),
    };
  });

  useEffect(() => {
    (async () => {
      try {
        const settings = await getMyTenantSettings();
        setAvailabilitySource(settings.availabilitySource || "internal");
      } catch (e) {
        setAvailabilitySource("internal");
      }
    })();
  }, []);

  useEffect(() => {
    if (!availabilitySource) return;
    loadSlots(currentRange.from, currentRange.to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availabilitySource, currentRange.from, currentRange.to]);

  const loadSlots = async (from, to) => {
    setLoading(true);
    try {
      let all = [];
      if (availabilitySource === "internal" || availabilitySource === "both") {
        try {
          const res = await listAvailabilitySlots({
            from: from.toISOString(),
            to: to.toISOString(),
            status: "available",
          });
          all = all.concat(res.slots || []);
        } catch {}
      }
      if (availabilitySource === "google" || availabilitySource === "both") {
        try {
          const res = await listGoogleCalendarEvents({
            from: from.toISOString(),
            to: to.toISOString(),
          });
          all = all.concat(res.events || []);
        } catch {}
      }
      all.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
      setSlots(all);
    } finally {
      setLoading(false);
    }
  };

  const handleTimeSlotClick = (day, hour) => {
    const slotDate = new Date(day);
    slotDate.setHours(hour, 0, 0, 0);
    setSelectedSlot({
      date: slotDate.toISOString().slice(0, 10),
      startTime: String(hour).padStart(2, "0") + ":00",
      endTime: String(hour + 1).padStart(2, "0") + ":00",
    });
    setShowSlotModal(true);
  };

  return (
    <div className="h-full w-full overflow-hidden bg-white">
      <div className="h-full">
        {loading ? (
          <div className="h-full flex items-center justify-center text-gray-500">
            Carregando...
          </div>
        ) : (
          <WeekView
            slots={slots}
            onSlotClick={setSelectedSlot}
            onTimeSlotClick={handleTimeSlotClick}
            onNavigate={(range) => setCurrentRange(range)}
          />
        )}
      </div>

      {showSlotModal && (
        <SlotModal
          slot={selectedSlot}
          onClose={() => {
            setShowSlotModal(false);
            setSelectedSlot(null);
          }}
          onSuccess={() => {
            setShowSlotModal(false);
            setSelectedSlot(null);
            // reload with current range
            loadSlots(currentRange.from, currentRange.to);
          }}
        />
      )}
    </div>
  );
}
