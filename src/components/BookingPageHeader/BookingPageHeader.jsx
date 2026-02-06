import React from "react";
import { Clock, Video } from "lucide-react"; // Ícones para um visual mais limpo

const BookingPageHeader = ({ profile, locale = "pt" }) => {
  // Textos por idioma para cabeçalho
  const i18n = {
    pt: {
      durationPrefix: "Horários de",
      meetInfo:
        "As informações da videoconferência do Google Meet são adicionadas após a reserva",
      defaultTitle: "Agende sua Reunião",
    },
    es: {
      durationPrefix: "Reuniones de",
      meetInfo:
        "La información de la videoconferencia de Google Meet se añade después de la reserva",
      defaultTitle: "Agenda tu reunión",
    },
  };
  const t = i18n[locale] || i18n.pt;
  // Google-like: mensagem curta com expansão
  const [expanded, setExpanded] = React.useState(false);
  // Mostra um esqueleto de carregamento enquanto os dados não chegam
  if (!profile) {
    return (
      <div className="border-b pb-8 mb-8 animate-pulse">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full bg-gray-200"></div>
          <div className="flex-1 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  const { companyName, publicProfile } = profile;
  // Usa o nome customizado se existir, senão, usa o nome da empresa
  const displayName = publicProfile?.displayName || companyName;

  // Welcome message: prefer ES text when locale='es' and a custom ES message exists
  const welcomeText =
    locale === "es"
      ? publicProfile?.welcomeMessageEs ||
        publicProfile?.welcomeMessage ||
        "¡Hola! 👋 Elige un horario abajo para hablar."
      : publicProfile?.welcomeMessage ||
        "Olá! 👋 Escolha um horário abaixo para conversarmos.";

  const showToggle = (welcomeText || "").trim().length > 120;
  const clampStyle = expanded
    ? undefined
    : {
        display: "-webkit-box",
        WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      };
  const toggleLabel =
    locale === "es"
      ? expanded
        ? "Mostrar menos"
        : "Mostrar más"
      : expanded
      ? "Mostrar menos"
      : "Mostrar mais";

  return (
    <div className="border-b pb-8 mb-8">
      <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
        {/* Foto ou Logo */}
        <img
          // Usa a imagem do perfil ou uma imagem padrão
          src={publicProfile?.profileImageUrl || "/Epafras3.png"}
          alt={`Logo de ${displayName}`}
          className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
        />
        <div className="flex-1">
          <p className="font-medium text-gray-900 text-lg">{displayName}</p>
          <h1 className="text-2xl font-semibold text-gray-900 mt-1">
            {publicProfile?.pageTitle || t.defaultTitle}
          </h1>

          {/* Informações da Reunião */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-gray-700 mt-3 text-sm">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-gray-500" />
              <span>
                {t.durationPrefix} {publicProfile?.meetingDuration || 45} min
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Video size={16} className="text-gray-500" />
              <span>{t.meetInfo}</span>
            </div>
          </div>
        </div>
        {/* Mensagem de Boas-vindas (opcional, à direita em telas maiores) */}
        <div className="w-full sm:w-auto sm:max-w-md text-sm text-gray-700 mt-4 sm:mt-0 self-start ml-auto">
          <p style={clampStyle}>{welcomeText}</p>
          {showToggle && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-1 text-blue-600 hover:text-blue-700 font-medium"
            >
              {toggleLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPageHeader;
