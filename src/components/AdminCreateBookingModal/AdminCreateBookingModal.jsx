import { useState, useMemo } from "react";
import { createBookingAdmin } from "../../services/apiService";

// Lightweight modal: parent controls open via rendering. Provide onClose() and onCreated(booking)
export default function AdminCreateBookingModal({
  open,
  onClose,
  onCreated,
  defaultDuration = 30,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const todayStr = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }, []);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const form = new FormData(e.currentTarget);
      const guestName = form.get("guestName").trim();
      const attendeeEmail = form.get("attendeeEmail").trim();
      const phone = form.get("phone").trim();
      const date = form.get("date"); // yyyy-mm-dd
      const time = form.get("time"); // HH:mm
      const duration = Number(form.get("duration")) || defaultDuration;
      const establishmentName = form.get("establishmentName").trim();
      const cnpj = form.get("cnpj").trim();
      const ticket = form.get("ticket").trim();
      const notes = form.get("notes").trim();

      // Basic validations
      if (!guestName) throw new Error("Informe o nome do convidado");
      if (!date || !time) throw new Error("Selecione data e horário");

      // Build ISO start time based on local timezone (avoid UTC date baseline issue)
      const startLocal = new Date(`${date}T${time}:00`);
      const eventStartTime = startLocal.toISOString();

      // Ticket normalization: only digits; backend already validates length/enablement
      const ticketDigits = ticket ? ticket.replace(/\D/g, "") : "";

      const payload = {
        guestName,
        attendeeEmail,
        phone,
        eventStartTime,
        durationMin: duration,
        establishmentName,
        cnpj,
        ticket: ticketDigits || undefined,
        notes,
      };

      const { booking } = await createBookingAdmin(payload);
      onCreated?.(booking);
      onClose?.();
    } catch (err) {
      const msg =
        err?.payload?.message || err?.message || "Erro ao criar agendamento";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Novo agendamento</h2>
          <button
            onClick={onClose}
            className="rounded p-2 text-gray-500 hover:bg-gray-100"
            disabled={submitting}
          >
            ✕
          </button>
        </div>

        {error ? (
          <div className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">
              Nome do convidado
            </label>
            <input
              name="guestName"
              type="text"
              className="w-full rounded border px-3 py-2"
              placeholder="Ex.: João Silva"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">E-mail</label>
            <input
              name="attendeeEmail"
              type="email"
              className="w-full rounded border px-3 py-2"
              placeholder="exemplo@dominio.com"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Telefone</label>
            <input
              name="phone"
              type="tel"
              className="w-full rounded border px-3 py-2"
              placeholder="(11) 99999-9999"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Data</label>
            <input
              name="date"
              type="date"
              min={todayStr}
              className="w-full rounded border px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Horário</label>
            <input
              name="time"
              type="time"
              className="w-full rounded border px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Duração (min)
            </label>
            <input
              name="duration"
              type="number"
              min={15}
              step={15}
              defaultValue={defaultDuration}
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">
              Ticket Movidesk
            </label>
            <input
              name="ticket"
              type="text"
              inputMode="numeric"
              pattern="^[0-9]{5,6}$"
              title="5 a 6 dígitos"
              maxLength={6}
              onInput={(e) => {
                const v = (e.target.value || "").replace(/\D/g, "").slice(0, 6);
                if (e.target.value !== v) e.target.value = v;
              }}
              className="w-full rounded border px-3 py-2"
              placeholder="Opcional — 5 a 6 dígitos"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Estabelecimento
            </label>
            <input
              name="establishmentName"
              type="text"
              className="w-full rounded border px-3 py-2"
              placeholder="Opcional"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">CNPJ</label>
            <input
              name="cnpj"
              type="text"
              className="w-full rounded border px-3 py-2"
              placeholder="Opcional"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">
              Observações
            </label>
            <textarea
              name="notes"
              className="w-full rounded border px-3 py-2"
              rows={3}
              placeholder="Opcional"
            />
          </div>

          <div className="md:col-span-2 mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border px-4 py-2"
              disabled={submitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
              disabled={submitting}
            >
              {submitting ? "Salvando..." : "+ Criar agendamento"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
