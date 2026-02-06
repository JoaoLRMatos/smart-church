import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom"; // Hook para ler parâmetros da URL
import { useAuth } from "../../context/AuthContext"; // Usado para o gatilho de atualização
import { useWeeklySchedule } from "../../hooks/useWeeklySchedule";
import { getPublicTenantProfile } from "../../services/apiService.js";
import { addDays, subDays } from "date-fns";

// Importando os componentes de UI
import WeekView from "../../components/WeekView/WeekView";
import { BookingModal } from "../../components/BookingModal/BookingModal";
import CustomCalendar from "../../components/Calendar/CustomCalendar.jsx";
import BookingPageHeader from "../../components/BookingPageHeader/BookingPageHeader";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Inline SVG flags for Brazil and Spain
const FlagBR = ({ className = "w-6 h-4" }) => (
  <svg
    viewBox="0 0 28 20"
    className={className + " rounded-sm border border-slate-300"}
    aria-hidden="true"
  >
    <rect width="28" height="20" fill="#009B3A" />
    <polygon points="14,2 26,10 14,18 2,10" fill="#FFDF00" />
    <circle cx="14" cy="10" r="4.6" fill="#002776" />
    {/* Optional white arc (simplified band) */}
    <path
      d="M9 9.8c1.8-1.1 3.9-1.5 6-1 1.6.4 3.2 1.2 4.5 2.4"
      stroke="#ffffff"
      strokeWidth="0.8"
      fill="none"
      opacity="0.9"
    />
  </svg>
);

const FlagES = ({ className = "w-6 h-4" }) => (
  <svg
    viewBox="0 0 28 20"
    className={className + " rounded-sm border border-slate-300"}
    aria-hidden="true"
  >
    <rect width="28" height="20" fill="#AA151B" />
    <rect y="5" width="28" height="10" fill="#F1BF00" />
    {/* Simplified coat of arms block */}
    <rect x="6" y="8" width="4" height="4" rx="0.5" fill="#AA151B" />
  </svg>
);

const SchedulingPage = () => {
  // --- Estados do Componente ---
  const [currentDate, setCurrentDate] = useState(null); // será definido após buscar slots
  const [tenantProfile, setTenantProfile] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState(null);
  const [locale, setLocale] = useState("pt"); // pt (default) | es
  const [userTimezone, setUserTimezone] = useState(null); // Timezone detectado do usuário

  const { slug } = useParams(); // Pega o 'slug' da URL, ex: /c/dra-ana
  const { profileVersion } = useAuth(); // "Escuta" por atualizações de perfil

  // --- Detectar o timezone do usuário ---
  useEffect(() => {
    try {
      const detectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setUserTimezone(detectedTimezone);
    } catch (error) {
      console.error("Erro ao detectar timezone:", error);
      setUserTimezone("America/Sao_Paulo"); // Fallback para GMT-3
    }
  }, []);

  // --- Efeito Principal para Carregar Todos os Dados da Página ---
  useEffect(() => {
    if (!slug) {
      setPageError(
        "Página de agendamento não encontrada. O identificador da empresa está faltando na URL."
      );
      setPageLoading(false);
      return;
    }

    const fetchPageData = async () => {
      setPageLoading(true);
      setPageError(null);
      try {
        const profileData = await getPublicTenantProfile(slug);
        setTenantProfile(profileData);

        // Busca slots disponíveis para encontrar o mais próximo
        const { getAvailableSlots } = await import("../../services/apiService");
        const slots = await getAvailableSlots(slug);
        if (slots && slots.length > 0) {
          slots.sort(
            (a, b) => new Date(a.start.dateTime) - new Date(b.start.dateTime)
          );
          setCurrentDate(new Date(slots[0].start.dateTime));
        } else {
          setCurrentDate(new Date());
        }
      } catch (err) {
        console.error("Falha ao buscar perfil do tenant:", err);
        setPageError(
          err.message ||
            "Não foi possível carregar os dados desta página de agendamento."
        );
      } finally {
        setPageLoading(false);
      }
    };
    fetchPageData();
  }, [slug, profileVersion]);

  // --- Gatilho para atualização automática dos horários ---
  const [scheduleRefresh, setScheduleRefresh] = useState(0);
  // --- Hook para buscar os horários da semana ---
  const {
    weeklySchedule,
    loading: scheduleLoading,
    error: scheduleError,
  } = useWeeklySchedule(slug, currentDate, scheduleRefresh);

  // --- Estados e Handlers para o Modal de Agendamento ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const handleSlotClick = (slot) => {
    setSelectedSlot(slot);
    setIsModalOpen(true);
  };
  // Fecha o modal normalmente, mas se houve agendamento, força atualização dos horários
  const closeModal = (refresh = false) => {
    setIsModalOpen(false);
    setSelectedSlot(null);
    if (refresh) setScheduleRefresh((v) => v + 1);
  };
  // Calcula quantos dias devem ser avançados/retrocedidos com base na largura
  const getVisibleDays = () => {
    const w = window.innerWidth;
    // Tailwind-ish breakpoints: sm=640, md=768, lg=1024
    if (w >= 1024) return 7;
    if (w >= 768) return 4;
    if (w >= 640) return 3;
    return 2; // mobile: mostrar 2 dias
  };

  const goToPreviousWeek = () =>
    setCurrentDate(subDays(currentDate, getVisibleDays()));
  const goToNextWeek = () =>
    setCurrentDate(addDays(currentDate, getVisibleDays()));
  if (pageLoading || !currentDate) {
    return (
      <p className="text-center p-8">Carregando página de agendamento...</p>
    );
  }

  if (pageError) {
    return <p className="text-center text-red-500 p-8">{pageError}</p>;
  }

  return (
    <>
      <div className="relative flex justify-center p-4 sm:p-6 md:p-8">
        {/* Seletor de idioma sobreposto (fora da div principal) */}
        <div className="absolute right-3 md:right-6 top-2 md:top-4 z-10">
          <div
            className="inline-flex items-center gap-1 rounded-full shadow-sm bg-white/80 backdrop-blur-sm border border-slate-200 px-1.5 py-1"
            role="group"
            aria-label="Selecionar idioma"
          >
            <button
              type="button"
              onClick={() => setLocale("pt")}
              className={`p-0.5 rounded-full transition ${
                locale === "pt"
                  ? "ring-2 ring-blue-500"
                  : "hover:ring-1 hover:ring-slate-300"
              }`}
              aria-pressed={locale === "pt"}
              aria-label="Português (Brasil)"
              title="Português (Brasil)"
            >
              <FlagBR />
            </button>
            <button
              type="button"
              onClick={() => setLocale("es")}
              className={`p-0.5 rounded-full transition ${
                locale === "es"
                  ? "ring-2 ring-blue-500"
                  : "hover:ring-1 hover:ring-slate-300"
              }`}
              aria-pressed={locale === "es"}
              aria-label="Español (España)"
              title="Español (España)"
            >
              <FlagES />
            </button>
          </div>
        </div>

        <div className="w-full bg-white max-w-7xl shadow-lg rounded-xl p-4 md:p-8 lg:p-12">
          <div className="flex items-start justify-between gap-2">
            <BookingPageHeader profile={tenantProfile} locale={locale} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <div className="lg:col-span-1 xl:col-span-1 flex justify-center lg:justify-start">
              <CustomCalendar
                selectedDate={currentDate}
                onDateChange={setCurrentDate}
                locale={locale}
              />
            </div>

            <div className="lg:col-span-2 xl:col-span-3 flex flex-col">
              <div className="flex justify-end mb-2">
                <p className="text-xs font-medium text-gray-500">
                  {userTimezone
                    ? `Fuso horário: ${userTimezone.replace(/_/g, " ")}`
                    : "(GMT-03:00) Horário Padrão de Brasília"}
                </p>
              </div>

              <div className="flex items-start gap-2">
                <button
                  onClick={goToPreviousWeek}
                  className="p-2 mt-12 rounded-full hover:bg-gray-100"
                  aria-label="Semana anterior"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>

                <div className="flex-grow">
                  {scheduleLoading ? (
                    <p className="text-center p-8 text-gray-500">
                      Carregando horários...
                    </p>
                  ) : scheduleError ? (
                    <p className="text-center p-8 text-red-500">
                      {scheduleError}
                    </p>
                  ) : (
                    <WeekView
                      schedule={weeklySchedule}
                      onSlotClick={handleSlotClick}
                      locale={locale}
                      userTimezone={userTimezone}
                    />
                  )}
                </div>

                <button
                  onClick={goToNextWeek}
                  className="p-2 mt-12 rounded-full hover:bg-gray-100"
                  aria-label="Próxima semana"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BookingModal
        isOpen={isModalOpen}
        closeModal={closeModal}
        selectedSlot={selectedSlot}
        tenantId={tenantProfile?._id}
        locale={locale}
        userTimezone={userTimezone}
      />

      {/* Rodapé com termos e política para o usuário final */}
      <div className="mt-8 mb-4 text-xs text-gray-500 text-center border-t pt-4 max-w-3xl mx-auto">
        <span>
          Ao agendar, você concorda com nossos{" "}
          <a
            href="/terms-user"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-700 underline hover:text-blue-900"
          >
            Termos de Uso do Usuário Final
          </a>{" "}
          e{" "}
          <a
            href="/privacy-user"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-700 underline hover:text-blue-900"
          >
            Política de Privacidade do Usuário Final
          </a>
          .
        </span>
        <br />
        <span>Seu uso está sujeito à nossa política de proteção de dados.</span>
      </div>
    </>
  );
};

export default SchedulingPage;
