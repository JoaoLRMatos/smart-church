import React from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  CalendarCheck,
  MessageCircle,
  Users,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Clock,
  Building2,
  Zap,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function HomePage() {
  const [tIndex, setTIndex] = React.useState(0);
  const [imageZoom, setImageZoom] = React.useState(false);

  const testimonials = React.useMemo(
    () => [
      {
        quote:
          "Reduzimos drasticamente os no-shows já no primeiro mês. A confirmação automática no WhatsApp faz toda a diferença.",
        author: "Gestora de Operações",
        role: "Clínica Integrada",
      },
      {
        quote:
          "A equipe conseguiu centralizar os atendimentos e visualizar a capacidade de cada técnico de forma simples.",
        author: "Coordenador de Serviços",
        role: "Field Service",
      },
      {
        quote:
          "Configuração em minutos e integração perfeita com o Google Calendar. Recomendamos.",
        author: "CEO",
        role: "HealthTech",
      },
    ],
    []
  );

  const stats = React.useMemo(
    () => [
      { label: "redução de faltas", value: "30%+" },
      { label: "conexão inicial", value: "<5 min" },
      { label: "agendas ativas", value: "120+" },
      { label: "satisfação NPS", value: "92" },
    ],
    []
  );

  const pillars = React.useMemo(
    () => [
      {
        icon: CalendarCheck,
        title: "Agendamentos inteligentes",
        description:
          "Links públicos com disponibilidade real, confirmação automática e slots otimizados para evitar conflitos.",
      },
      {
        icon: MessageCircle,
        title: "WhatsApp automatizado",
        description:
          "Confirmações, lembretes e follow-ups com mensagens personalizadas e opt-out assegurado.",
      },
      {
        icon: Users,
        title: "Gestão multi-equipe",
        description:
          "Visão consolidada de unidades, técnicos e agendas para balancear demanda e capacidade.",
      },
      {
        icon: ShieldCheck,
        title: "Privacidade e confiança",
        description:
          "Escopos mínimos, armazenamento seguro de tokens e controle total sobre remoção de dados.",
      },
    ],
    []
  );

  const workflow = React.useMemo(
    () => [
      {
        step: "01",
        title: "Conecte seu calendário",
        description:
          "Integre Google Calendar em poucos cliques. Sincronizamos eventos existentes e evitamos sobreposições.",
      },
      {
        step: "02",
        title: "Configure fluxos",
        description:
          "Defina serviços, duração, unidades e campos extras. Customize mensagens de confirmação e lembrete.",
      },
      {
        step: "03",
        title: "Compartilhe e confirme",
        description:
          "Envie links públicos ou coloque no site. Cada agendamento aciona confirmações automáticas via WhatsApp.",
      },
      {
        step: "04",
        title: "Monitore resultados",
        description:
          "Acompanhe presenças, cancelamentos e capacidade em dashboards simples e focados no dia a dia.",
      },
    ],
    []
  );

  const faqs = React.useMemo(
    () => [
      {
        question: "Preciso de cartão de crédito para usar o Beta?",
        answer:
          "Não. Durante o Beta a plataforma é gratuita e não solicitamos dados de cobrança. Você decide quando encerrar.",
      },
      {
        question: "Como funcionam as confirmações pelo WhatsApp?",
        answer:
          "As mensagens são enviadas automaticamente em fluxos configuráveis. O cliente confirma com um toque e você define lembretes extras.",
      },
      {
        question: "Posso operar múltiplas unidades ou marcas?",
        answer:
          "Sim. O Epafras Agenda é multi-tenant: personalize agendas por unidade e centralize a gestão em um painel único.",
      },
      {
        question: "Quais dados vocês armazenam?",
        answer:
          "Apenas o necessário para processar agendamentos e disparos. Tokens ficam criptografados e você pode solicitar remoção a qualquer momento.",
      },
    ],
    []
  );

  React.useEffect(() => {
    const id = setInterval(
      () => setTIndex((i) => (i + 1) % testimonials.length),
      7000
    );
    return () => clearInterval(id);
  }, [testimonials.length]);

  return (
    <div
      className="min-h-screen  flex flex-col text-white"
      style={{
        background:
          "linear-gradient(180deg, #1801ad 0%, #5170ff 50%, #0cc0df 100% )",
      }}
    >
      <main className="flex-1">
        <section className="relative overflow-hidden  text-white">
          <div className="absolute inset-0">
            <div className="absolute -top-32 -left-24 h-72 w-72 rounded-full bg-[#00e5ff] opacity-50 blur-3xl" />
            <div className="absolute top-1/3 -right-10 h-80 w-80 rounded-full bg-[#00eaff] opacity-40 blur-3xl" />
            <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-via-blue-900/60 to-transparent" />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 pt-20 pb-24 md:pt-28 md:pb-32 grid lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs tracking-wide uppercase">
                <Sparkles className="h-3.5 w-3.5" /> Beta público disponível
              </span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight">
                Agenda conectada, confirmações automáticas e clientes presentes.
              </h1>
              <p className="text-base md:text-lg text-white/80 max-w-xl">
                Elimine no-shows com confirmações e lembretes via WhatsApp,
                sincronize agendas com Google Calendar e entregue uma
                experiência moderna para cada agendamento.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-blue-900 shadow-lg shadow-black/20 hover:shadow-xl transition"
                >
                  Começar gratuitamente
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#workflow"
                  className="inline-flex justify-center items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
                >
                  Ver como funciona
                </a>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                {stats.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl bg-white/5 px-4 py-3"
                  >
                    <p className="text-2xl font-bold">{item.value}</p>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-white/60">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative hidden lg:flex items-center justify-center">
              <img
                src="/PaginaDeAgendamento.png"
                alt="Página de agendamento"
                className="rounded-2xl shadow-2xl max-w-full h-auto cursor-pointer hover:opacity-90 transition"
                onClick={() => setImageZoom(true)}
              />
            </div>
          </div>
        </section>

        {/* Modal de zoom da imagem */}
        {imageZoom && (
          <div
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setImageZoom(false)}
          >
            <div className="relative max-w-6xl w-full">
              <button
                onClick={() => setImageZoom(false)}
                className="absolute -top-12 right-0 text-white hover:text-gray-300 transition"
                aria-label="Fechar"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
              <img
                src="/PaginaDeAgendamento.png"
                alt="Página de agendamento - Visualização ampliada"
                className="rounded-xl w-full h-auto shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
        )}

        <section id="features" className="py-16  ">
          <div className="max-w-7xl mx-auto px-4 space-y-12">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs uppercase font-medium tracking-[0.32em] text-white/60">
                  pilares da plataforma
                </p>
                <h2 className="mt-2 text-3xl font-extrabold text-white">
                  Tudo que você precisa para agendas que convertem
                </h2>
              </div>
              <p className="max-w-xl text-sm text-white/80">
                Simplifique o agendamento, automatize mensagens e mantenha a
                operação alinhada. Cada módulo foi pensado para reduzir faltas e
                liberar tempo da sua equipe.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {pillars.map(({ icon, title, description }) => {
                const IconComponent = icon;
                return (
                  <div
                    key={title}
                    className="relative h-full rounded-2xl bg-white/10 backdrop-blur-sm p-5 border border-white/20 transition hover:-translate-y-1 hover:bg-white/15"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white">
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-white">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">
                      {description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="workflow" className="py-16 ">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-[1.2fr,1fr] items-center">
              <div>
                <p className="text-xs uppercase font-medium tracking-[0.32em] text-white/60">
                  passo a passo
                </p>
                <h2 className="mt-2 text-3xl font-extrabold text-white">
                  Conecte, personalize, compartilhe e acompanhe
                </h2>
                <p className="mt-4 max-w-2xl text-sm text-white/80">
                  Em poucos minutos você passa a operar com confirmações
                  automáticas e visão consolidada da agenda. Sem planilhas, sem
                  chamadas manuais, sem surpresas de última hora.
                </p>
                <div className="mt-8 space-y-4">
                  {workflow.map((item) => (
                    <div
                      key={item.step}
                      className="flex gap-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-5"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue-900 text-sm font-semibold flex-shrink-0">
                        {item.step}
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-semibold text-white">
                          {item.title}
                        </h3>
                        <p className="text-sm text-white/70 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 text-white p-8">
                  <h3 className="text-lg font-semibold">
                    Operação visível em tempo real
                  </h3>
                  <p className="mt-3 text-sm text-white/70">
                    Centralize agendas de unidades, salas ou profissionais e
                    receba alertas quando um cliente confirmar ou cancelar.
                  </p>
                  <ul className="mt-6 space-y-3 text-sm text-white/70">
                    <li className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-emerald-300" /> Slots
                      sincronizados com Google Calendar
                    </li>
                    <li className="flex items-center gap-3">
                      <Zap className="h-4 w-4 text-emerald-300" /> Lembretes
                      programados e reenvio automático
                    </li>
                    <li className="flex items-center gap-3">
                      <Building2 className="h-4 w-4 text-emerald-300" />{" "}
                      Multiunidade com controles de permissão
                    </li>
                  </ul>
                </div>
                <div className="rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 p-6">
                  <p className="text-xs uppercase tracking-[0.32em] text-white/60">
                    integrações
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-white">
                    Conecte o ecossistema que você já usa
                  </h3>
                  <div className="mt-5 grid grid-cols-2 gap-4 text-sm text-white/80">
                    <div className="rounded-2xl bg-white/10 border border-white/20 px-4 py-3">
                      Google Calendar
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/20 px-4 py-3">
                      WhatsApp Business
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/20 px-4 py-3">
                      Salesforce (via Zapier)
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/20 px-4 py-3">
                      Muvdesk
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 ">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid gap-10 lg:grid-cols-[1fr,1fr] items-center">
              <div className="space-y-6">
                <p className="text-xs uppercase font-medium tracking-[0.32em] text-white/60">
                  beta ativo
                </p>
                <h2 className="text-3xl font-extrabold text-white">
                  Plano gratuito durante todo o Beta
                </h2>
                <p className="text-sm text-white/80">
                  Valide redução de faltas sem custo. Enquanto o Beta estiver
                  ativo, o acesso é ilimitado e você conta com suporte
                  prioritário para acelerar a implantação.
                </p>
                <ul className="space-y-3 text-sm text-white/80">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />{" "}
                    Suporte por e-mail com SLA de 48h
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />{" "}
                    Templates de mensagens em português e inglês
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" /> Acesso
                    a novos recursos liberados semanalmente
                  </li>
                </ul>
              </div>
              <div className="rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 p-8">
                <h3 className="text-lg font-semibold text-white">
                  Roadmap 2025
                </h3>
                <ul className="mt-4 space-y-3 text-sm text-white/80">
                  <li>
                    <strong>Disponível agora:</strong> agenda pública, WhatsApp,
                    multi-tenant, integrações iniciais.
                  </li>
                  <li>
                    <strong>Em andamento:</strong> relatórios de presença,
                    dashboards operacionais, melhorias UX.
                  </li>
                  <li>
                    <strong>Próximos passos:</strong> disponibilidade avançada,
                    exportação CSV, novos webhooks.
                  </li>
                </ul>
                <Link
                  to="/login"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-blue-900 shadow-lg hover:shadow-xl transition"
                >
                  Abrir conta Beta
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="security" className="py-16  text-white">
          <div className="max-w-7xl mx-auto px-4 grid gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <p className="text-xs uppercase font-medium tracking-[0.32em] text-white/40">
                privacidade em primeiro lugar
              </p>
              <h2 className="text-3xl font-extrabold">
                Transparência total sobre dados e escopos
              </h2>
              <p className="text-sm text-white/70">
                Tokens criptografados, escopos mínimos e nenhuma utilização para
                treinamento de IA. Você mantém o controle e pode remover dados
                quando quiser.
              </p>
              <ul className="space-y-3 text-sm text-white/70">
                <li className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-300" /> Escopos
                  mínimos para criação e leitura de eventos
                </li>
                <li className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-300" /> Tokens
                  protegidos com rotação e auditoria
                </li>
                <li className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-300" /> Processo
                  claro de remoção e exportação de dados
                </li>
              </ul>
              <div className="flex flex-wrap gap-4 pt-2 text-xs">
                <Link to="/privacy" className="underline hover:text-white">
                  Política de Privacidade
                </Link>
                <Link to="/terms" className="underline hover:text-white">
                  Termos de Uso
                </Link>
                <Link to="/delete-data" className="underline hover:text-white">
                  Solicitar remoção de dados
                </Link>
              </div>
            </div>
            <div className="relative rounded-3xl border border-white/10 bg-white/5 p-8">
              <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
                escopos google em uso
              </h3>
              <ul className="mt-6 space-y-2 text-sm text-white/80">
                <li>https://www.googleapis.com/auth/calendar</li>
                <li>https://www.googleapis.com/auth/calendar.events</li>
                <li>https://www.googleapis.com/auth/userinfo.profile</li>
                <li>https://www.googleapis.com/auth/userinfo.email</li>
              </ul>
              <p className="mt-6 text-xs text-white/50">
                Utilizados exclusivamente para listar calendários, criar e
                gerenciar eventos associados aos agendamentos e identificar o
                usuário autenticado.
              </p>
            </div>
          </div>
        </section>

        <section id="testimonials" className="py-16 ">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs uppercase font-medium tracking-[0.32em] text-white/60">
                  histórias reais
                </p>
                <h2 className="mt-2 text-3xl font-extrabold text-white">
                  Operações mais previsíveis e clientes presentes
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setTIndex(
                      (tIndex - 1 + testimonials.length) % testimonials.length
                    )
                  }
                  className="rounded-full bg-white/10 backdrop-blur-sm border border-white/20 p-2 text-white hover:bg-white/20 transition"
                  aria-label="Depoimento anterior"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setTIndex((tIndex + 1) % testimonials.length)}
                  className="rounded-full bg-white/10 backdrop-blur-sm border border-white/20 p-2 text-white hover:bg-white/20 transition"
                  aria-label="Próximo depoimento"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="mt-8 relative">
              <div className="rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 p-8">
                <p className="text-lg leading-relaxed text-white/90">
                  “{testimonials[tIndex].quote}”
                </p>
                <div className="mt-6 text-sm font-medium text-white">
                  {testimonials[tIndex].author}
                </div>
                <div className="text-xs uppercase tracking-[0.22em] text-white/60">
                  {testimonials[tIndex].role}
                </div>
              </div>
              <div className="mt-4 flex justify-center gap-2">
                {testimonials.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2.5 w-2.5 rounded-full ${
                      i === tIndex ? "bg-white" : "bg-white/30"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="py-16 ">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center">
              <p className="text-xs uppercase font-medium tracking-[0.32em] text-white/60">
                dúvidas frequentes
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-white">
                Tudo o que você precisa saber antes de começar
              </h2>
            </div>
            <div className="mt-12 space-y-4">
              {faqs.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-5"
                >
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-white">
                    {item.question}
                    <ArrowRight className="h-4 w-4 transition group-open:rotate-90" />
                  </summary>
                  <p className="mt-3 text-sm text-white/80 leading-relaxed">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="py-16 ">
          <div className="max-w-7xl mx-auto px-4 grid gap-10 md:grid-cols-[1.1fr,1fr]">
            <div className="space-y-5">
              <p className="text-xs uppercase font-medium tracking-[0.32em] text-white/60">
                contato
              </p>
              <h2 className="text-3xl font-extrabold text-white">
                Fale com a equipe Epafras
              </h2>
              <p className="text-sm text-white/80">
                Dúvidas sobre verificação, integrações ou privacidade? Envie um
                e-mail e responderemos em até 2 dias úteis.
              </p>
              <a
                href="mailto:jojoaoluca02@gmail.com"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-blue-900 shadow-lg hover:shadow-xl transition"
              >
                jojoaoluca02@gmail.com
              </a>
            </div>
            <div className="rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 p-6 text-sm text-white/80">
              <h3 className="text-base font-semibold text-white">
                O que você encontra na plataforma
              </h3>
              <ul className="mt-4 space-y-2">
                <li>
                  <strong className="text-white">Objetivo:</strong> reduzir
                  faltas, organizar agendas e automatizar comunicações.
                </li>
                <li>
                  <strong className="text-white">Perfis:</strong>{" "}
                  administradores, gestores, profissionais e clientes finais.
                </li>
                <li>
                  <strong className="text-white">Diferenciais:</strong>{" "}
                  confirmações automáticas, multi-tenant, integrações
                  habilitadas para escala.
                </li>
              </ul>
              <p className="mt-4 text-xs text-white/60">
                Página alinhada aos requisitos de verificação Google OAuth,
                descrevendo escopos, fluxos e formas de contato.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 bg-gradient-to-r from-[#5170ff] to-[#0cc0df] text-white">
          <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-extrabold leading-tight">
              Reduza faltas e mantenha sua agenda sempre cheia
            </h2>
            <p className="text-sm md:text-base text-white/85">
              Conecte Google Calendar, automatize WhatsApp e concentre-se no
              atendimento. Nós cuidamos das confirmações e lembretes.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-semibold text-blue-900 shadow-lg shadow-black/20 hover:shadow-xl"
            >
              Criar conta agora
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className=" py-8 text-center text-xs text-white/60">
        © {new Date().getFullYear()} Epafras Agenda. Todos os direitos
        reservados.
      </footer>
    </div>
  );
}
