// src/pages/AdminSettingsPage/AdminSettingsPage.jsx
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import {
  getMyTenant,
  getGoogleAuthUrl,
  getMyGoogleCalendars,
  saveMyCalendarConfig,
  updateMyPublicProfile,
  uploadImage,
  getMyTenantSettings,
  updateMyTenantSettings,
} from "../../../services/apiService";
import { useAuth } from "../../../context/AuthContext";
import {
  FaUserCircle,
  FaUser,
  FaGoogle,
  FaWhatsapp,
  FaSlidersH,
  FaListUl,
} from "react-icons/fa";
import Toast from "../../../components/ui/Toast";
import WhatsappConnectModal from "../../../components/Whatsapp/WhatsappConnectModal.jsx"; // ainda usado no hook de status
// Tabs extraídas
import ProfileTab from "./tabs/ProfileTab";
import GoogleTab from "./tabs/GoogleTab";
import WhatsappTab from "./tabs/WhatsappTab";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:3000";
const DEFAULT_WHATSAPP_BASE = `${API_BASE_URL.replace(/\/$/, "")}/whatsapp`;

// --- Sub-Abas (componentes) ---
// Mantemos neste arquivo para patch inicial; em etapa futura podemos extrair para /tabs

const AdminSettingsPage = () => {
  // Consentimento para integração Google
  const [googleConsent, setGoogleConsent] = useState(false);
  const [tenant, setTenant] = useState(null);
  const [calendars, setCalendars] = useState([]);
  const [selectedCalendar, setSelectedCalendar] = useState("");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [isSaving, setIsSaving] = useState(false);
  // WhatsApp status
  const [waStatus, setWaStatus] = useState(null); // connected | qr | connecting | none | loading
  const [waLoading, setWaLoading] = useState(false);
  const [showWaModal, setShowWaModal] = useState(false);
  // Messaging templates moved to Whatsapp tab
  // Assuntos configuráveis para o modal de agendamento
  // Assuntos descontinuado
  // Estados necessários para GoogleTab
  const [bookingAdvanceMinutes, setBookingAdvanceMinutes] = useState(0);
  const [bookingMaxDaysAhead, setBookingMaxDaysAhead] = useState(0);
  const [availabilitySource, setAvailabilitySource] = useState("google");
  // (Gestor tenant removido) Estados e efeito de assignments eliminados

  const location = useLocation();
  const navigate = useNavigate();

  // --- Tabs ---
  const initialTab = (() => {
    const p = new URLSearchParams(location.search);
    return p.get("tab") || "profile";
  })();
  const [activeTab, setActiveTab] = useState(initialTab);
  const switchTab = (id) => {
    setActiveTab(id);
    const p = new URLSearchParams(location.search);
    p.set("tab", id);
    navigate(
      { pathname: location.pathname, search: p.toString() },
      { replace: true },
    );
  };

  const BASE_TABS = [
    { id: "profile", label: "Perfil", Icon: FaUser },
    { id: "google", label: "Google", Icon: FaGoogle },
    { id: "whatsapp", label: "WhatsApp", Icon: FaWhatsapp },
  ];

  const { register, handleSubmit, reset, watch } = useForm();

  const [imagePreview, setImagePreview] = useState(null);
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  // Para imagem de fundo
  const [bgImagePreview, setBgImagePreview] = useState(null);
  const [selectedBgImageFile, setSelectedBgImageFile] = useState(null);
  // Preview e seleção da imagem de fundo
  const handleBgImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedBgImageFile(file);
      setBgImagePreview(URL.createObjectURL(file));
    }
  };

  // Remover imagem de fundo
  const handleRemoveBgImage = () => {
    setSelectedBgImageFile(null);
    setBgImagePreview(null);
    // Limpa o campo no formulário
    reset({ ...watch(), backgroundImageUrl: null });
    // Limpa do tenant local para sumir do preview imediatamente
    setTenant((prev) =>
      prev
        ? {
            ...prev,
            publicProfile: {
              ...prev.publicProfile,
              backgroundImageUrl: null,
            },
          }
        : prev,
    );
  };
  // Cor de fundo customizável
  // const profileImageUrl = watch("profileImageUrl"); // removido pois não é utilizado
  const { refreshProfile } = useAuth();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    if (refreshProfile) {
      return;
    }

    const processPageLoad = async () => {
      setLoading(true);

      const params = new URLSearchParams(location.search);
      const authStatus = params.get("google_auth");

      if (authStatus === "success") {
        setFeedback({
          type: "success",
          message: "Google Calendar conectado com sucesso!",
        });
        navigate("/admin/settings", { replace: true });
      } else if (authStatus === "error") {
        setFeedback({
          type: "error",
          message: "Erro ao conectar com Google Calendar.",
        });
        navigate("/admin/settings", { replace: true });
      }

      try {
        const tenantData = await getMyTenant();
        setTenant(tenantData);
        reset(tenantData.publicProfile);

        if (tenantData?.googleCredentials?.refreshToken) {
          const calendarList = await getMyGoogleCalendars();
          setCalendars(calendarList);
          setSelectedCalendar(tenantData.availabilityCalendarId || "");
        }
      } catch (error) {
        setFeedback({
          type: "error",
          message: "Erro ao carregar configurações.",
          error,
        });
      } finally {
        setLoading(false);
      }
    };

    processPageLoad();
  }, [refreshProfile, reset, navigate, location.search]);

  // Messaging templates loading moved to WhatsappTab

  // Carrega settings (ticket + required fields)
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await getMyTenantSettings();
        if (typeof data.ticketFieldEnabled === "boolean") {
          setTicketEnabled(data.ticketFieldEnabled);
        }
        if (data.fieldsEnabled && typeof data.fieldsEnabled === "object") {
          setFieldsEnabled((prev) => ({ ...prev, ...data.fieldsEnabled }));
        }
        if (data.fieldsRequired && typeof data.fieldsRequired === "object") {
          setFieldsRequired((prev) => ({ ...prev, ...data.fieldsRequired }));
        }
        // Coerção robusta (backend pode retornar string)
        if (
          data.bookingAdvanceMinutes !== undefined &&
          data.bookingAdvanceMinutes !== null
        ) {
          const num = Number(data.bookingAdvanceMinutes);
          setBookingAdvanceMinutes(Number.isFinite(num) ? num : 0);
        }
        if (
          data.bookingMaxDaysAhead !== undefined &&
          data.bookingMaxDaysAhead !== null
        ) {
          const num = Number(data.bookingMaxDaysAhead);
          setBookingMaxDaysAhead(Number.isFinite(num) ? num : 0);
        }
        // i18n overrides (ES)
        const es = data?.i18n?.es;
        if (es && typeof es === "object") {
          setEsActive(true);
          setEsFieldsEnabled(es.fieldsEnabled || {});
          setEsFieldsRequired(es.fieldsRequired || {});
        } else {
          setEsActive(false);
          setEsFieldsEnabled({});
          setEsFieldsRequired({});
        }
        // pass savedAttendees down via component; nothing to set in root state now
        setSavedAttendees(data.savedAttendees || []);
        // assuntos configuráveis
        // Assuntos removidos
        setCustomFormFields(
          Array.isArray(data.customFormFields) ? data.customFormFields : [],
        );
        // Fonte de disponibilidade
        if (data.availabilitySource) {
          setAvailabilitySource(data.availabilitySource);
        }
      } catch {
        // ignora
      }
    };
    loadSettings();
  }, []);

  // Funções para salvar configurações do Google Tab
  const [savingBookingRules, setSavingBookingRules] = useState(false);
  const handleSaveBookingRules = async () => {
    setSavingBookingRules(true);
    setFeedback({ type: "", message: "" });
    try {
      await updateMyTenantSettings({
        bookingAdvanceMinutes,
        bookingMaxDaysAhead,
      });
      setFeedback({ type: "success", message: "Regras salvas." });
    } catch (e) {
      setFeedback({
        type: "error",
        message: e.message || "Falha ao salvar regras",
      });
    } finally {
      setSavingBookingRules(false);
    }
  };

  const [savingAvailabilitySource, setSavingAvailabilitySource] =
    useState(false);
  const handleSaveAvailabilitySource = async (newSource) => {
    setSavingAvailabilitySource(true);
    setFeedback({ type: "", message: "" });
    try {
      await updateMyTenantSettings({ availabilitySource: newSource });
      setAvailabilitySource(newSource);
      setFeedback({
        type: "success",
        message: "Fonte de disponibilidade atualizada.",
      });
    } catch (e) {
      setFeedback({
        type: "error",
        message: e.message || "Falha ao salvar fonte",
      });
    } finally {
      setSavingAvailabilitySource(false);
    }
  };

  // Messaging helpers moved into WhatsappTab

  // Carrega status WhatsApp (simples, sem admin key, rota pública de status)
  useEffect(() => {
    if (!tenant?.slug) return;
    let cancelled = false;
    const WHATSAPP_BASE =
      import.meta.env.VITE_WHATSAPP_BASE_URL || DEFAULT_WHATSAPP_BASE;
    const fetchStatus = async () => {
      try {
        setWaLoading(true);
        const res = await fetch(`${WHATSAPP_BASE}/status/${tenant.slug}`);
        const data = await res.json().catch(() => null);
        if (!cancelled) setWaStatus(data?.status || "none");
      } catch {
        if (!cancelled) setWaStatus(null);
      } finally {
        if (!cancelled) setWaLoading(false);
      }
    };
    fetchStatus();
    // Poll enquanto não conectado
    const int = setInterval(() => {
      if (waStatus !== "connected" && waStatus !== "open") fetchStatus();
    }, 10000);
    return () => {
      cancelled = true;
      clearInterval(int);
    };
  }, [tenant?.slug, waStatus]);

  const onProfileSubmit = async (formData) => {
    setIsSaving(true);
    setFeedback({ type: "", message: "" });

    try {
      if (selectedImageFile) {
        const imageUrl = await uploadImage(selectedImageFile, "perfil_image");
        formData.profileImageUrl = imageUrl;
      }
      // Upload da imagem de fundo, se houver
      if (selectedBgImageFile) {
        const bgImageUrl = await uploadImage(
          selectedBgImageFile,
          "background_image",
        );
        formData.backgroundImageUrl = bgImageUrl;
      }
      await updateMyPublicProfile(formData);

      setFeedback({
        type: "success",
        message: "Perfil atualizado com sucesso!",
      });
      // Limpa seleção após salvar
      setSelectedBgImageFile(null);
    } catch (error) {
      console.error("Erro ao salvar o perfil:", error);
      setFeedback({
        type: "error",
        message: error?.message
          ? `Erro ao salvar o perfil: ${error.message}`
          : "Erro ao salvar o perfil.",
        error,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConnectGoogle = async () => {
    if (!googleConsent) {
      setFeedback({
        type: "error",
        message:
          "Você precisa aceitar os Termos de Uso e a Política de Privacidade para conectar com o Google.",
      });
      return;
    }
    try {
      const { authUrl } = await getGoogleAuthUrl();
      window.location.href = authUrl;
    } catch (error) {
      setFeedback({
        type: "error",
        message: "Erro ao iniciar autenticação com o Google.",
        error,
      });
    }
  };

  const handleSaveConfig = async () => {
    if (!selectedCalendar) {
      setFeedback({
        type: "error",
        message: "Selecione um calendário.",
      });
      return;
    }

    setIsSaving(true);
    setFeedback({ type: "", message: "" });

    try {
      await saveMyCalendarConfig({ calendarId: selectedCalendar });
      setFeedback({
        type: "success",
        message: "Configuração salva com sucesso. Redirecionando...",
      });
      setTimeout(() => navigate("/"), 2000);
    } catch (error) {
      setFeedback({
        type: "error",
        message: "Erro ao salvar configuração.",
        error,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const isGoogleConnected = !!tenant?.googleCredentials?.refreshToken;

  // já definido anteriormente no fluxo original; garantir single definition
  if (refreshProfile || loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-4"></div>
        <span className="text-blue-900 font-semibold text-lg">
          Carregando configurações...
        </span>
      </div>
    );
  }

  return (
    <>
      <Toast
        type={feedback.type}
        message={feedback.message}
        onClose={() => setFeedback({ type: "", message: "" })}
      />
      <div className="container mx-auto p-4 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <h1
            className="text-3xl font-bold flex items-center gap-2"
            style={{ color: "#1801ad" }}
          >
            <FaUserCircle style={{ color: "#5170ff" }} /> Configurações
          </h1>
          <nav
            className="w-full overflow-x-auto"
            aria-label="Abas de configuração"
          >
            <div className="inline-flex items-center gap-2 bg-blue-50/70 border border-blue-100 rounded-xl p-1 min-w-max">
              {(() => {
                const features = tenant?.settings?.features || {};
                const hasGoogle = features.googleCalendarEnabled !== false;
                const hasWhatsapp = features.whatsappEnabled !== false;
                const hasGoogleChat = features.googleChatEnabled !== false;
                const hasZapier = features.zapierEnabled !== false;
                const hasMuvdesk = features.muvdeskEnabled !== false;
                const hasMessages = features.messagesEnabled !== false;
                const hasUsers = features.usersEnabled !== false;
                const hasCustomFields = features.customFieldsEnabled !== false;
                const visibleTabs = BASE_TABS.filter((t) => {
                  if (t.id === "google") return hasGoogle;
                  if (t.id === "whatsapp") return hasWhatsapp;
                  if (t.id === "googleChat") return hasGoogleChat;
                  if (t.id === "zapier") return hasZapier;
                  if (t.id === "muvdesk") return hasMuvdesk;
                  if (t.id === "messaging") return hasMessages;
                  if (t.id === "users") return hasUsers;
                  if (t.id === "customFields") return hasCustomFields;
                  return true;
                });
                return visibleTabs.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => switchTab(t.id)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all flex items-center gap-2 ${
                      activeTab === t.id
                        ? "bg-white text-[#1801ad] border-[#5170ff] shadow"
                        : "bg-transparent text-[#1801ad] border-transparent hover:bg-white hover:border-blue-200"
                    }`}
                  >
                    {t.Icon && <t.Icon className="text-[#5170ff]" />}
                    <span>{t.label}</span>
                  </button>
                ));
              })()}
            </div>
          </nav>
        </div>
        <div className="space-y-8">
          {activeTab === "profile" && (
            <ProfileTab
              tenant={tenant}
              register={register}
              handleSubmit={handleSubmit}
              onProfileSubmit={onProfileSubmit}
              isSaving={isSaving}
              imagePreview={imagePreview}
              handleImageChange={handleImageChange}
              bgImagePreview={bgImagePreview}
              handleBgImageChange={handleBgImageChange}
              handleRemoveBgImage={handleRemoveBgImage}
            />
          )}
          {activeTab === "google" &&
            (() => {
              const features = tenant?.settings?.features || {};
              const hasGoogle = features.googleCalendarEnabled !== false;
              if (!hasGoogle)
                return (
                  <div className="p-4 border rounded bg-yellow-50 text-yellow-800">
                    O módulo Google Calendar está desabilitado no seu plano.
                  </div>
                );
              return (
                <GoogleTab
                  isGoogleConnected={isGoogleConnected}
                  googleConsent={googleConsent}
                  setGoogleConsent={setGoogleConsent}
                  handleConnectGoogle={handleConnectGoogle}
                  calendars={calendars}
                  selectedCalendar={selectedCalendar}
                  setSelectedCalendar={setSelectedCalendar}
                  handleSaveConfig={handleSaveConfig}
                  isSaving={isSaving}
                  bookingAdvanceMinutes={bookingAdvanceMinutes}
                  setBookingAdvanceMinutes={setBookingAdvanceMinutes}
                  bookingMaxDaysAhead={bookingMaxDaysAhead}
                  setBookingMaxDaysAhead={setBookingMaxDaysAhead}
                  onSaveBookingRules={handleSaveBookingRules}
                  savingBookingRules={savingBookingRules}
                  availabilitySource={availabilitySource}
                  onSaveAvailabilitySource={handleSaveAvailabilitySource}
                  savingAvailabilitySource={savingAvailabilitySource}
                />
              );
            })()}
          {activeTab === "whatsapp" &&
            (() => {
              const features = tenant?.settings?.features || {};
              const hasWhatsapp = features.whatsappEnabled !== false;
              if (!hasWhatsapp)
                return (
                  <div className="p-4 border rounded bg-yellow-50 text-yellow-800">
                    O módulo WhatsApp está desabilitado no seu plano.
                  </div>
                );
              return (
                <WhatsappTab
                  tenant={tenant}
                  waStatus={waStatus}
                  waLoading={waLoading}
                  showWaModal={showWaModal}
                  setShowWaModal={setShowWaModal}
                  setWaStatus={setWaStatus}
                />
              );
            })()}
        </div>
      </div>
    </>
  );
};

export default AdminSettingsPage;
