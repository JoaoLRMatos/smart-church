// src/pages/TermsPage.jsx

import React from "react";

const TermsPage = () => {
  return (
    <div className="container mx-auto max-w-3xl p-4 md:p-8 bg-white shadow-md rounded-lg my-8">
      <h1 className="text-3xl font-bold mb-4">Termos de Uso</h1>
      <p className="text-sm text-gray-500 mb-6">
        Última atualização: 20 de Agosto de 2025
      </p>

      <div className="space-y-6 text-gray-700">
        <section>
          <p>
            Bem-vindo ao <strong>Epafras</strong>. Ao utilizar nosso sistema de
            agendamento, você concorda com os seguintes termos e condições de
            uso. Leia atentamente antes de utilizar nossos serviços.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">1. Uso do Serviço</h2>
          <p>
            O Epafras é uma plataforma que conecta empresas e clientes finais
            para facilitar agendamentos. Você concorda em utilizar o sistema de
            forma legal e apropriada, não devendo:
          </p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Utilizar o serviço para fins ilícitos ou fraudulentos.</li>
            <li>
              Compartilhar credenciais de acesso com terceiros não autorizados.
            </li>
            <li>Tentar comprometer a segurança do sistema.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">2. Responsabilidades</h2>
          <p>
            Cada usuário é responsável pelas informações inseridas no sistema. O
            Epafras não se responsabiliza por erros de dados fornecidos pelos
            clientes ou administradores.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">
            3. Integração com Google e WhatsApp
          </h2>
          <p>
            Ao conectar sua conta do Google, você autoriza o acesso limitado aos
            seus calendários conforme descrito em nossa Política de Privacidade.
            As mensagens enviadas via WhatsApp dependem da integração oficial e
            podem estar sujeitas a limitações impostas pelo próprio WhatsApp.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">
            4. Limitação de Responsabilidade
          </h2>
          <p>
            O Epafras é fornecido "como está". Embora nos esforcemos para
            garantir estabilidade e segurança, não garantimos que o serviço
            esteja livre de falhas, indisponibilidades ou interrupções.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">
            5. Encerramento da Conta
          </h2>
          <p>
            Você pode encerrar sua conta a qualquer momento, solicitando a
            exclusão de dados conforme descrito na nossa Política de
            Privacidade. Reservamo-nos o direito de suspender ou encerrar contas
            que violem estes termos.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">
            6. Alterações nos Termos
          </h2>
          <p>
            Podemos atualizar estes Termos de Uso periodicamente. Caso haja
            mudanças significativas, notificaremos você através do painel do
            sistema ou por e-mail.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TermsPage;
