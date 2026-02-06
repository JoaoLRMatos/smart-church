import React, { Fragment, useEffect, useMemo, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import {
  addAttendeeToBooking,
  getMyTenantSettings,
} from "../../services/apiService";

/**
 * AddAttendeeModal
 * Props:
 * - isOpen: boolean
 * - closeModal: () => void
 * - bookingId: string | null
 * - onAdded?: () => void
 */
export default function AddAttendeeModal({
  isOpen,
  closeModal,
  bookingId,
  onAdded,
}) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setEmail("");
      setName("");
      setError(null);
      setSuccess(null);
      setLoading(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const loadSaved = async () => {
      try {
        setLoadingSaved(true);
        const data = await getMyTenantSettings();
        setSaved(Array.isArray(data.savedAttendees) ? data.savedAttendees : []);
      } catch {
        setSaved([]);
      } finally {
        setLoadingSaved(false);
      }
    };
    if (isOpen) loadSaved();
  }, [isOpen]);

  const isValidEmail = useMemo(() => {
    if (!email) return false;
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  }, [email]);

  const handleClose = () => {
    if (loading) return; // prevent closing while submitting
    closeModal();
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    setError(null);
    setSuccess(null);
    if (!bookingId) {
      setError("Agendamento inválido.");
      return;
    }
    if (!isValidEmail) {
      setError("Informe um e-mail válido.");
      return;
    }
    try {
      setLoading(true);
      await addAttendeeToBooking(bookingId, {
        email: email.trim(),
        name: name?.trim() || undefined,
      });
      setSuccess("Participante adicionado e notificado.");
      if (onAdded) onAdded();
      setTimeout(() => closeModal(), 700);
    } catch (err) {
      setError(err?.message || "Falha ao adicionar participante.");
    } finally {
      setLoading(false);
    }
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
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl shadow-blue-200/50 transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-lg font-semibold leading-6 text-gray-900"
                >
                  Adicionar participante
                </Dialog.Title>

                <p className="mt-1 text-sm text-slate-500">
                  Informe o e-mail do usuário que você deseja adicionar a este
                  agendamento. Um convite será enviado automaticamente.
                </p>

                <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                  {error && (
                    <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                      {error}
                    </div>
                  )}
                  {success && (
                    <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-2">
                      {success}
                    </div>
                  )}

                  {/* Seleção de contato pré-cadastrado */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                      Selecionar contato (opcional)
                    </label>
                    <div className="flex gap-2">
                      <select
                        className="flex-1 border border-slate-200 rounded-md px-3 py-2 text-sm"
                        disabled={loadingSaved || saved.length === 0}
                        value="__none__"
                        onChange={(e) => {
                          const v = e.target.value;
                          if (!v || v === "__none__") return;
                          const found = saved.find((s) => s.email === v);
                          if (found) {
                            setEmail(found.email || "");
                            setName(found.name || "");
                          }
                          // reset select to placeholder
                          e.target.value = "__none__";
                        }}
                      >
                        <option value="__none__">
                          {loadingSaved
                            ? "Carregando contatos..."
                            : saved.length
                            ? "Escolha um contato"
                            : "Nenhum contato salvo"}
                        </option>
                        {saved.map((s) => (
                          <option key={s.email} value={s.email}>
                            {s.name ? `${s.name} <${s.email}>` : s.email}
                          </option>
                        ))}
                      </select>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      Ou preencha abaixo manualmente
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="attendee-email"
                      className="text-[11px] font-medium uppercase tracking-wide text-slate-500"
                    >
                      E-mail do participante
                    </label>
                    <input
                      id="attendee-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                      placeholder="nome@empresa.com"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="attendee-name"
                      className="text-[11px] font-medium uppercase tracking-wide text-slate-500"
                    >
                      Nome (opcional)
                    </label>
                    <input
                      id="attendee-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                      placeholder="Ex.: Maria Silva"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleClose}
                      disabled={loading}
                      className="px-3 py-2 text-sm rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !isValidEmail}
                      className="px-4 py-2 text-sm rounded-md bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow hover:opacity-95 disabled:opacity-60"
                    >
                      {loading ? "Adicionando..." : "Adicionar"}
                    </button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
