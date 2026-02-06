import React, { Fragment, useEffect, useMemo, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { getMyTenantSettings } from "../../services/apiService";

/**
 * BookingDetailsModal
 * Props:
 * - isOpen: boolean
 * - onClose: () => void
 * - booking: object | null
 */
export default function BookingDetailsModal({ isOpen, onClose, booking }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const s = await getMyTenantSettings();
        if (mounted) setSettings(s || null);
      } catch {
        if (mounted) setSettings(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    if (isOpen) load();
    return () => {
      mounted = false;
    };
  }, [isOpen]);

  const customFieldLabels = useMemo(() => {
    const map = new Map();
    const defs = settings?.customFormFields || [];
    defs.forEach((f) => {
      if (f?.key) map.set(f.key, f.label || f.key);
    });
    return map;
  }, [settings]);

  const fmtDateTime = (d) => {
    if (!d) return "—";
    try {
      const dd = new Date(d);
      return dd.toLocaleString("pt-BR", {
        dateStyle: "full",
        timeStyle: "short",
      });
    } catch {
      return String(d);
    }
  };

  const rows = useMemo(() => {
    const b = booking || {};
    const base = [
      { label: "Nome", value: b.guestName || "—" },
      { label: "E-mail", value: b.attendeeEmail || "—" },
      { label: "Telefone", value: b.phoneNumber || "—" },
      { label: "Estabelecimento", value: b.establishmentName || "—" },
      { label: "CNPJ", value: b.cnpj || "—" },
      { label: "Ticket", value: b.ticket || "—" },
      { label: "Status", value: b.status || "—" },
      { label: "Data/Hora", value: fmtDateTime(b.eventStartTime) },
    ];
    const customs = Array.isArray(b.customFields) ? b.customFields : [];
    const customRows = customs.map((cf) => {
      const k = cf?.key || "—";
      const v = cf?.value ?? "—";
      const label = customFieldLabels.get(k) || k.replace(/_/g, " ");
      return { label, value: v };
    });
    return [...base, ...customRows];
  }, [booking, customFieldLabels]);

  const attendees = useMemo(() => {
    return Array.isArray(booking?.additionalAttendees)
      ? booking.additionalAttendees
      : [];
  }, [booking]);

  const handleClose = () => {
    if (loading) return;
    onClose?.();
  };

  return (
    <Transition appear show={!!isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/30" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl shadow-blue-200/50 transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-lg font-semibold leading-6 text-gray-900"
                >
                  Detalhes do agendamento
                </Dialog.Title>

                <div className="mt-3 text-sm text-slate-600">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {rows.map((r, idx) => (
                      <div
                        key={idx}
                        className="border border-slate-200 rounded-md p-3 bg-slate-50/60"
                      >
                        <div className="text-[11px] uppercase tracking-wide text-slate-500">
                          {r.label}
                        </div>
                        <div className="text-slate-800 break-words">
                          {String(r.value || "—")}
                        </div>
                      </div>
                    ))}
                  </div>

                  {attendees.length > 0 && (
                    <div className="mt-4">
                      <div className="text-[11px] uppercase tracking-wide text-slate-500 mb-2">
                        Participantes adicionais
                      </div>
                      <ul className="space-y-2">
                        {attendees.map((a, i) => (
                          <li
                            key={i}
                            className="border border-slate-200 rounded-md p-3 bg-slate-50/60"
                          >
                            <div className="text-slate-800">
                              {a.name || "—"}
                            </div>
                            <div className="text-slate-600 text-xs">
                              {a.email}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-3 py-2 text-sm rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
                  >
                    Fechar
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
