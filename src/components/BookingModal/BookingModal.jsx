import React, { Fragment, useState, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { createBooking } from "../../services/apiService";
import ScheduleCreated from "../Alert/ScheduleCreated";
import InputField from "../Form/InputField";
import { formataCNPJ, limpaCNPJ, validaCNPJ } from "../../utils/cnpj";
import PhoneField from "../Form/PhoneField";
import SelectField from "../Form/SelectField";

// Constantes para os estados da view, evitando erros de digitação
const VIEW_STATES = {
  FORM: "form",
  SUCCESS: "success",
};

// util para gerar value a partir do label
const toSlug = (s = "") =>
  s
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);

export const BookingModal = ({
  isOpen,
  closeModal,
  selectedSlot,
  tenantId,
  locale = "pt",
  userTimezone,
}) => {
  const { slug } = useParams(); // <-- pega o slug da URL pública
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
    setError,
  } = useForm();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [view, setView] = useState(VIEW_STATES.FORM);
  const [submittedData, setSubmittedData] = useState(null); // Para guardar os dados após o envio
  const [ticketEnabled, setTicketEnabled] = useState(false);
  // Mensagens de boas-vindas (PT/ES) para exibir no topo do modal
  const [welcomeMessagePt, setWelcomeMessagePt] = useState("");
  const [welcomeMessageEs, setWelcomeMessageEs] = useState("");
  // Expand/collapse do texto introdutório (estilo Google)
  const [introExpanded, setIntroExpanded] = useState(false);
  // Estados base vindos do perfil (sem aplicar i18n ainda)
  const [baseFieldsRequired, setBaseFieldsRequired] = useState({
    requireGuestName: true,
    requireAttendeeEmail: true,
    requirePhoneNumber: false,
    requireEstablishmentName: true,
    requireCnpj: true,
    requireSubject: true,
  });
  const [baseFieldsEnabled, setBaseFieldsEnabled] = useState({
    enableGuestName: true,
    enableAttendeeEmail: true,
    enablePhoneNumber: true,
    enableEstablishmentName: true,
    enableCnpj: true,
    enableSubject: true,
  });
  const [i18nOverrides, setI18nOverrides] = useState({});
  const [fieldsRequired, setFieldsRequired] = useState({
    requireGuestName: true,
    requireAttendeeEmail: true,
    requirePhoneNumber: false,
    requireEstablishmentName: true,
    requireCnpj: true,
    requireSubject: true,
  });
  const [fieldsEnabled, setFieldsEnabled] = useState({
    enableGuestName: true,
    enableAttendeeEmail: true,
    enablePhoneNumber: true,
    enableEstablishmentName: true,
    enableCnpj: true,
    enableSubject: true,
  });
  // Assunto removido
  const [customFieldsDefs, setCustomFieldsDefs] = useState([]);

  // Traduções básicas (PT/ES)
  const T = {
    pt: {
      title: "Confirmar Agendamento",
      fill: "Por favor, preencha seus dados abaixo.",
      name: "Nome Completo",
      email: "Email",
      phone: "Celular",
      establishment: "Nome do estabelecimento",
      cnpj: "CNPJ",
      ticket: "Ticket",
      cancel: "Cancelar",
      submit: "Confirmar Agendamento",
      reqName: "O nome é obrigatório",
      reqEmail: "O email é obrigatório",
      invalidEmail: "Endereço de email inválido",
      reqEst: "O nome do estabelecimento é obrigatório",
      reqTicket: "O ticket é obrigatório",
      ticketHint: "Informe um número de ticket com 5 a 6 dígitos.",
      schedulingForDate: (d, t) => (
        <>
          Você está agendando para o dia <strong>{d}</strong> às{" "}
          <strong>{t}</strong>.
        </>
      ),
      selectPlaceholder: "Selecione uma opção...",
    },
    es: {
      title: "Confirmar cita",
      fill: "Por favor, complete sus datos a continuación.",
      name: "Nombre completo",
      email: "Correo electrónico",
      phone: "Teléfono",
      establishment: "Nombre del establecimiento",
      cnpj: "CNPJ",
      ticket: "Ticket",
      cancel: "Cancelar",
      submit: "Confirmar cita",
      reqName: "El nombre es obligatorio",
      reqEmail: "El correo es obligatorio",
      invalidEmail: "Correo electrónico inválido",
      reqEst: "El nombre del establecimiento es obligatorio",
      reqTicket: "El ticket es obligatorio",
      ticketHint: "Ingrese un número de ticket de 5 a 6 dígitos.",
      schedulingForDate: (d, t) => (
        <>
          Está reservando para el día <strong>{d}</strong> a las{" "}
          <strong>{t}</strong>.
        </>
      ),
      selectPlaceholder: "Seleccione una opción...",
    },
  };
  const t = T[locale] || T.pt;

  // Carrega perfil público para obter settings e campos configuráveis
  useEffect(() => {
    const load = async () => {
      try {
        if (!slug) return;
        const { getPublicTenantProfile } = await import(
          "../../services/apiService.js"
        );
        const profile = await getPublicTenantProfile(slug);
        if (
          profile?.settings &&
          typeof profile.settings.ticketFieldEnabled === "boolean"
        ) {
          setTicketEnabled(profile.settings.ticketFieldEnabled);
        }
        // Mensagens públicas
        setWelcomeMessagePt(
          profile?.publicProfile?.welcomeMessage
            ? profile.publicProfile.welcomeMessage
            : ""
        );
        setWelcomeMessageEs(
          profile?.publicProfile?.welcomeMessageEs
            ? profile.publicProfile.welcomeMessageEs
            : ""
        );
        // Salva bases e overrides i18n (sem aplicar ainda)
        setBaseFieldsEnabled({
          ...baseFieldsEnabled,
          ...(profile?.settings?.fieldsEnabled || {}),
        });
        setBaseFieldsRequired({
          ...baseFieldsRequired,
          ...(profile?.settings?.fieldsRequired || {}),
        });
        setI18nOverrides(profile?.settings?.i18n || {});
        // Assunto removido
        // campos personalizados
        const defs = Array.isArray(profile?.settings?.customFormFields)
          ? profile.settings.customFormFields
          : [];
        setCustomFieldsDefs(defs);
      } catch {
        // silencioso
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Aplica overrides conforme locale
  useEffect(() => {
    // Partimos das bases
    let fe = { ...baseFieldsEnabled };
    let fr = { ...baseFieldsRequired };
    const ov = i18nOverrides?.[locale] || {};
    if (ov.fieldsEnabled) fe = { ...fe, ...ov.fieldsEnabled };
    if (ov.fieldsRequired) fr = { ...fr, ...ov.fieldsRequired };
    // Regra específica: em ES (e outros que não sejam PT), esconder CNPJ por padrão
    if (locale !== "pt") {
      const esOverride = i18nOverrides?.[locale]?.fieldsEnabled;
      // Se não houver override explícito para enableCnpj, forçar false
      if (!esOverride || typeof esOverride.enableCnpj === "undefined") {
        fe.enableCnpj = false;
      }
      const esReqOverride = i18nOverrides?.[locale]?.fieldsRequired;
      if (!esReqOverride || typeof esReqOverride.requireCnpj === "undefined") {
        fr.requireCnpj = false;
      }
    }
    setFieldsEnabled(fe);
    setFieldsRequired(fr);
  }, [locale, baseFieldsEnabled, baseFieldsRequired, i18nOverrides]);

  // Resetar o estado do modal sempre que ele for aberto
  useEffect(() => {
    if (isOpen) {
      setView(VIEW_STATES.FORM);
      setServerError(null);
      setIsSubmitting(false);
      setSubmittedData(null);
      reset(); // Limpa os campos e erros do formulário
    }
  }, [isOpen, reset]);

  const onSubmit = async (formData) => {
    if (!selectedSlot || !tenantId) {
      setServerError("Informações de agendamento ou tenant ausentes.");
      return;
    }

    setIsSubmitting(true);
    setServerError(null);

    // Transforma valores de campos personalizados para array { key, value }
    const customFields = Array.isArray(customFieldsDefs)
      ? customFieldsDefs
          .filter((f) => f && f.enabled !== false)
          .map((f) => ({ key: f.key, value: formData[`cf_${f.key}`] }))
          .filter(
            (p) => p.value !== undefined && p.value !== null && p.value !== ""
          )
      : [];

    const bookingData = {
      ...formData,
      locale,
      cnpj: formData.cnpj ? limpaCNPJ(formData.cnpj) : undefined,
      // Assunto removido
      customFields,
      eventId: selectedSlot.id,
    };

    try {
      const result = await createBooking(slug, bookingData);
      console.log("Agendamento criado com sucesso:", result);
      setSubmittedData(formData); // Salva os dados do formulário para a tela de sucesso
      setView(VIEW_STATES.SUCCESS);
    } catch (error) {
      console.error("Erro ao criar agendamento:", error);
      // Se vier um erro específico de ticket inválido do backend, exibimos junto ao campo
      const msg =
        error?.payload?.error ||
        error?.payload?.message ||
        error?.message ||
        "";
      if (/ticket inválido/i.test(msg)) {
        setError("ticket", {
          type: "manual",
          message: "Ticket não encontrado. Verifique o número (5 a 6 dígitos).",
        });
        // Não mostramos alerta genérico nesse caso
        return;
      }
      setServerError(msg || "Não foi possível completar o agendamento.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fechar modal
  const handleClose = () => {
    if (view === VIEW_STATES.SUCCESS) {
      setTimeout(() => closeModal(true), 200);
    } else {
      closeModal(false);
    }
  };

  if (!selectedSlot) return null;

  const startDate = new Date(selectedSlot.start.dateTime);
  const timezone = userTimezone || "America/Sao_Paulo";

  const formattedDate = startDate.toLocaleDateString(
    locale === "es" ? "es-ES" : "pt-BR",
    {
      timeZone: timezone,
    }
  );
  const formattedTime = startDate.toLocaleTimeString(
    locale === "es" ? "es-ES" : "pt-BR",
    {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone,
    }
  );

  // Valor do CNPJ (controlado para refletir a máscara)
  const cnpjValue = watch("cnpj") || "";
  // Bloqueia teclas não numéricas (permite navegação/edição)
  const allowKey = (e) => {
    const k = e.key;
    const ctrl = e.ctrlKey || e.metaKey;
    if (
      // dígitos
      /[0-9]/.test(k) ||
      // controles
      [
        "Backspace",
        "Delete",
        "Tab",
        "Escape",
        "Enter",
        "Home",
        "End",
        "ArrowLeft",
        "ArrowRight",
      ].includes(k) ||
      // atalhos (copiar/colar/recortar/selecionar tudo)
      (ctrl && ["a", "c", "v", "x"].includes(k.toLowerCase()))
    ) {
      return; // permitido
    }
    e.preventDefault();
  };
  const onPasteDigits = (e) => {
    const text = (e.clipboardData?.getData("text") || "").replace(/\D/g, "");
    const masked = formataCNPJ(text);
    e.preventDefault();
    setValue("cnpj", masked, { shouldValidate: true, shouldDirty: true });
  };

  // Clamp welcome/intro message like Google (2 lines + expand)
  const introText =
    locale === "es" ? welcomeMessageEs || welcomeMessagePt : welcomeMessagePt;
  const introShowToggle = (introText || "").trim().length > 120;
  const introClampStyle = introExpanded
    ? undefined
    : {
        display: "-webkit-box",
        WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      };
  const introToggleLabel =
    locale === "es"
      ? introExpanded
        ? "Mostrar menos"
        : "Mostrar más"
      : introExpanded
      ? "Mostrar menos"
      : "Mostrar mais";

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-300"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-400"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-300"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                {view === VIEW_STATES.FORM ? (
                  <>
                    <Dialog.Title
                      as="h3"
                      className="text-lg font-medium leading-6 text-gray-900"
                    >
                      {t.title}
                    </Dialog.Title>
                    <div className="mt-2">
                      {introText && (
                        <div className="mb-4 text-sm text-gray-700">
                          <p style={introClampStyle}>{introText}</p>
                          {introShowToggle && (
                            <button
                              type="button"
                              onClick={() => setIntroExpanded((v) => !v)}
                              className="mt-1 text-blue-600 hover:text-blue-700 font-medium"
                            >
                              {introToggleLabel}
                            </button>
                          )}
                        </div>
                      )}
                      <p className="text-sm text-gray-600">
                        {t.schedulingForDate(formattedDate, formattedTime)}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">{t.fill}</p>
                    </div>

                    <form
                      onSubmit={handleSubmit(onSubmit)}
                      className="mt-4 space-y-4"
                    >
                      {fieldsEnabled.enableGuestName && (
                        <InputField
                          id="guestName"
                          label={t.name}
                          register={register}
                          errors={errors}
                          validationRules={
                            fieldsRequired.requireGuestName
                              ? { required: t.reqName }
                              : {}
                          }
                        />
                      )}
                      {fieldsEnabled.enableAttendeeEmail && (
                        <InputField
                          id="attendeeEmail"
                          label={t.email}
                          type="email"
                          register={register}
                          errors={errors}
                          validationRules={
                            fieldsRequired.requireAttendeeEmail
                              ? {
                                  required: t.reqEmail,
                                  pattern: {
                                    value:
                                      /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: t.invalidEmail,
                                  },
                                }
                              : {
                                  pattern: {
                                    value:
                                      /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: t.invalidEmail,
                                  },
                                }
                          }
                        />
                      )}
                      {fieldsEnabled.enablePhoneNumber && (
                        <PhoneField
                          value={watch("phoneNumber") || ""}
                          onChange={(value) => setValue("phoneNumber", value)}
                          error={errors.phoneNumber?.message}
                          label={t.phone}
                          required={!!fieldsRequired.requirePhoneNumber}
                        />
                      )}
                      {fieldsEnabled.enableEstablishmentName && (
                        <InputField
                          id="establishmentName"
                          label={t.establishment}
                          register={register}
                          errors={errors}
                          validationRules={
                            fieldsRequired.requireEstablishmentName
                              ? {
                                  required: t.reqEst,
                                }
                              : {}
                          }
                        />
                      )}
                      {fieldsEnabled.enableCnpj && (
                        <div>
                          <label
                            htmlFor="cnpj"
                            className="block text-sm font-medium text-black"
                          >
                            {t.cnpj}
                          </label>
                          <input
                            id="cnpj"
                            type="text"
                            inputMode="numeric"
                            value={cnpjValue}
                            onKeyDown={allowKey}
                            onPaste={onPasteDigits}
                            maxLength={18}
                            className={`mt-1 block w-full h-8 px-2 rounded-md shadow-sm duration-300 outline-none font-sans text-black ring-1 focus:ring-1 ${
                              errors.cnpj
                                ? "ring-red-500 focus:ring-red-600"
                                : "ring-blue-200 focus:ring-blue-300"
                            }`}
                            {...register("cnpj", {
                              onChange: (e) => {
                                const masked = formataCNPJ(e.target.value);
                                // atualiza o valor controlado com a máscara
                                setValue("cnpj", masked, {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });
                              },
                              validate: (v) => {
                                const digits = limpaCNPJ(v);
                                if (
                                  fieldsRequired.requireCnpj &&
                                  digits.length === 0
                                ) {
                                  return locale === "es"
                                    ? "El CNPJ es obligatorio"
                                    : "O CNPJ é obrigatório";
                                }
                                if (digits.length > 0 && !validaCNPJ(digits)) {
                                  return locale === "es"
                                    ? "CNPJ inválido"
                                    : "CNPJ inválido";
                                }
                                return true;
                              },
                            })}
                          />
                          {errors.cnpj && (
                            <p
                              id="cnpj-error"
                              role="alert"
                              className="mt-1 text-sm text-red-600"
                            >
                              {errors.cnpj.message}
                            </p>
                          )}
                        </div>
                      )}
                      {/* Campos personalizados do tenant */}
                      {customFieldsDefs
                        .filter((f) => f && f.enabled !== false)
                        .map((f) => {
                          const fieldId = `cf_${f.key}`;
                          if (f.type === "select") {
                            const options = (f.options || []).map((label) => ({
                              value: toSlug(label),
                              label,
                            }));
                            return (
                              <SelectField
                                key={f.key}
                                id={fieldId}
                                label={f.label}
                                register={register}
                                errors={errors}
                                options={options}
                                validationRules={
                                  f.required
                                    ? { required: `${f.label} é obrigatório` }
                                    : {}
                                }
                              />
                            );
                          }
                          // text or number -> use InputField
                          return (
                            <InputField
                              key={f.key}
                              id={fieldId}
                              label={f.label}
                              type={f.type === "number" ? "number" : "text"}
                              register={register}
                              errors={errors}
                              validationRules={
                                f.required
                                  ? { required: `${f.label} é obrigatório` }
                                  : {}
                              }
                            />
                          );
                        })}
                      {/* Assunto removido */}
                      {ticketEnabled && (
                        <InputField
                          id="ticket"
                          label="Ticket"
                          register={register}
                          errors={errors}
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          validationRules={{
                            required: "O ticket é obrigatório",
                            validate: (v) =>
                              /^(?:\d{5,6})$/.test(
                                String(v || "").replace(/\D/g, "")
                              ) ||
                              "Informe um número de ticket válido (5 a 6 dígitos).",
                            setValueAs: (v) =>
                              v ? String(v).replace(/\D/g, "") : v,
                          }}
                        />
                      )}

                      <div className="mt-6 flex justify-end space-x-3">
                        <button
                          type="button"
                          onClick={handleClose}
                          className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:bg-blue-300 disabled:cursor-not-allowed"
                        >
                          {isSubmitting ? "Agendando..." : t.submit}
                        </button>
                      </div>

                      {serverError && (
                        <p className="mt-4 text-center text-sm text-red-600">
                          {serverError}
                        </p>
                      )}
                    </form>
                  </>
                ) : (
                  <ScheduleCreated
                    attendeeEmail={submittedData?.attendeeEmail}
                    onClose={handleClose}
                  />
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};
