// src/pages/PrivacyPolicyPage.jsx

import React from "react";

const PrivacyPolicyPage = () => {
  return (
    <div className="container mx-auto max-w-3xl p-4 md:p-8 bg-white shadow-md rounded-lg my-8">
      <h1 className="text-3xl font-bold mb-4">Política de Privacidade</h1>
      <p className="text-sm text-gray-500 mb-6">
        Última atualização: 17 de Agosto de 2025
      </p>

      <div className="space-y-6 text-gray-700">
        <p>
          Bem-vindo à Política de Privacidade do <strong>Epafras</strong>. Sua
          privacidade é importante para nós. Esta política explica quais
          informações coletamos de você e de seus clientes, como as usamos e
          como as protegemos.
        </p>

        <section>
          <h2 className="text-2xl font-semibold mb-2">
            1. Coleta de Informações
          </h2>
          <p>
            Coletamos as seguintes informações para fornecer nossos serviços:
          </p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>
              <strong>
                Informações de Cadastro do Cliente (Administrador):
              </strong>{" "}
              Nome, nome da empresa, e-mail e senha (armazenada de forma segura
              e criptografada).
            </li>
            <li>
              <strong>Informações de Integração com o Google:</strong> Quando
              você (nosso cliente) conecta sua conta do Google, nós solicitamos
              acesso para visualizar e gerenciar seus calendários. Armazenamos
              um token de autorização seguro para manter a conexão ativa. Também
              coletamos seu nome e foto de perfil do Google para personalizar
              sua página.
            </li>
            <li>
              <strong>Informações de Agendamento (Cliente Final):</strong>{" "}
              Quando um cliente final agenda um horário com você, coletamos as
              informações do formulário, como nome, e-mail, telefone e CNPJ.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">
            2. Uso das Informações
          </h2>
          <p>Utilizamos suas informações exclusivamente para:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Operar e manter o serviço de agendamento.</li>
            <li>Criar e gerenciar eventos no seu Google Calendar conectado.</li>
            <li>
              Enviar notificações de confirmação e lembretes de agendamento via
              WhatsApp.
            </li>
            <li>
              Personalizar a sua página pública de agendamento com seu nome,
              logo e outras configurações.
            </li>
            <li>
              Permitir que você, como administrador, gerencie seus agendamentos.
            </li>
          </ul>
          <p className="mt-2">
            <strong>
              Nós não vendemos, alugamos ou compartilhamos suas informações
              pessoais com terceiros para fins de marketing.
            </strong>
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">
            3. Acesso à Agenda do Google
          </h2>
          <p>
            O uso de informações recebidas das APIs do Google seguirá a{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Política de Dados do Usuário dos Serviços de API do Google
            </a>
            , incluindo os requisitos de Uso Limitado. Nosso aplicativo apenas
            lê os horários do calendário que você selecionou para verificar a
            disponibilidade e cria novos eventos quando um agendamento é feito.
            Não armazenamos os detalhes dos seus eventos pessoais.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">4. Segurança</h2>
          <p>
            Implementamos medidas técnicas e organizacionais adequadas para
            proteger suas informações contra acesso não autorizado, alteração,
            divulgação ou destruição. Todas as senhas são armazenadas de forma
            criptografada, e a comunicação entre seu navegador e nossos
            servidores é protegida por criptografia (HTTPS).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">5. Seus Direitos</h2>
          <p>
            Você tem o direito de acessar, corrigir ou deletar suas informações
            pessoais. Você pode gerenciar a maioria das suas informações
            diretamente no seu painel de configurações ou pode nos contatar em{" "}
            <strong>jojoaoluca02@gmail.com</strong> para solicitar a exclusão da
            sua conta e de todos os dados associados.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">
            6. Alterações nesta Política
          </h2>
          <p>
            Podemos atualizar esta Política de Privacidade periodicamente. A
            data da última atualização será sempre indicada no início da página.
            Recomendamos que você revise esta política regularmente para estar
            ciente de quaisquer alterações.
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
