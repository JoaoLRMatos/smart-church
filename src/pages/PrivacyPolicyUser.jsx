import React from "react";

const PrivacyPolicyUser = () => (
  <div className="max-w-2xl mx-auto p-6 text-gray-800">
    <h1 className="text-2xl font-bold mb-4">Política de Privacidade</h1>
    <p className="mb-2">
      Esta política explica como coletamos, usamos e protegemos os dados
      fornecidos por você ao agendar um serviço nesta plataforma.
    </p>
    <p className="text-xs text-gray-500">Última atualização: 24/09/2025</p>
    <h2 className="text-lg font-semibold mt-4 mb-2">
      1. Quais dados coletamos?
    </h2>
    <ul className="list-disc ml-6 mb-2">
      <li>Nome completo</li>
      <li>Email</li>
      <li>Telefone</li>
      <li>Nome do estabelecimento (se aplicável)</li>
      <li>CPF/CNPJ (se aplicável)</li>
      <li>Informações do agendamento (data, horário, assunto)</li>
    </ul>
    <h2 className="text-lg font-semibold mt-4 mb-2">
      2. Como usamos seus dados?
    </h2>
    <ul className="list-disc ml-6 mb-2">
      <li>Para efetivar o agendamento solicitado</li>
      <li>Para enviar confirmações e lembretes do agendamento</li>
      <li>Para comunicação relacionada ao serviço agendado</li>
      <li>Para cumprir obrigações legais e regulatórias</li>
    </ul>
    <h2 className="text-lg font-semibold mt-6 mb-2">3. Dados do Google</h2>
    <p className="mb-2">
      Quando você conecta sua conta Google, podemos acessar dados necessários ao
      funcionamento das seguintes funcionalidades: gerenciamento de eventos no
      Google Calendar e leitura de transcrições de reuniões salvas em seu Google
      Drive (Google Docs). Utilizamos o princípio do menor privilégio e acesso
      estritamente em modo de <strong>somente leitura</strong> para conteúdos do
      Drive/Docs.
    </p>
    <h3 className="text-base font-semibold mt-3 mb-1">
      3.1 Escopos e finalidade
    </h3>
    <ul className="list-disc ml-6 mb-2">
      <li>
        <code>https://www.googleapis.com/auth/drive.readonly</code>: localizar e
        ler, em modo somente leitura, documentos do Google Drive que contenham
        transcrições de reuniões do Google Meet, a fim de gerar e exibir um
        resumo ao próprio usuário/tenant.
      </li>
      <li>
        (Opcional){" "}
        <code>https://www.googleapis.com/auth/documents.readonly</code>: ler o
        conteúdo/estrutura do Google Docs em modo somente leitura quando
        necessário para melhorar a extração do texto da transcrição.
      </li>
      <li>
        <code>https://www.googleapis.com/auth/calendar</code> e
        <code> https://www.googleapis.com/auth/calendar.events</code>: criar e
        atualizar eventos no calendário escolhido pelo usuário/tenant, anexar
        links do Google Meet e listar disponibilidade.
      </li>
      <li>
        <code>https://www.googleapis.com/auth/userinfo.profile</code> e
        <code> https://www.googleapis.com/auth/userinfo.email</code>: obter
        nome, foto e e‑mail para vincular a conta Google ao tenant e exibir a
        marca (perfil público) no agendador.
      </li>
    </ul>
    <h3 className="text-base font-semibold mt-3 mb-1">
      3.2 Dados que tratamos
    </h3>
    <ul className="list-disc ml-6 mb-2">
      <li>
        Drive/Docs: metadados mínimos (ID do arquivo, nome, tipo, horário de
        modificação) e trechos de texto necessários para gerar o resumo da
        reunião. Não criamos, editamos, movemos ou excluímos arquivos do seu
        Drive.
      </li>
      <li>
        Calendar: dados do evento (ID, horário, participantes e descrição) para
        gerir o agendamento.
      </li>
      <li>
        Userinfo: nome, foto e e‑mail para identificação e exibição de
        informações do tenant.
      </li>
    </ul>
    <h3 className="text-base font-semibold mt-3 mb-1">
      3.3 Uso limitado e proibições
    </h3>
    <p className="mb-2">
      Cumprimos a{" "}
      <a
        className="text-blue-600 underline"
        href="https://developers.google.com/terms/api-services-user-data-policy"
        target="_blank"
        rel="noreferrer"
      >
        Google API Services User Data Policy
      </a>{" "}
      e os
      <a
        className="text-blue-600 underline ml-1"
        href="https://developers.google.com/drive/api/guides/api-specific#additional_requirements_for_specific_scopes"
        target="_blank"
        rel="noreferrer"
      >
        Limited Use Requirements
      </a>
      . Os dados obtidos por meio das APIs do Google não são vendidos e não são
      usados para anúncios. O acesso é limitado ao necessário para oferecer as
      funcionalidades descritas acima. O acesso humano a esses dados é restrito
      a casos de suporte com consentimento do usuário/tenant.
    </p>
    <h3 className="text-base font-semibold mt-3 mb-1">3.4 Compartilhamento</h3>
    <p className="mb-2">
      Não compartilhamos dados do Google com terceiros para fins de marketing.
      Opcionalmente, para gerar resumos, o conteúdo da transcrição pode ser
      enviado a um provedor de IA escolhido pelo cliente (p. ex., processador de
      dados contratado), exclusivamente para a finalidade de sumarização e em
      conformidade com esta Política.
    </p>
    <h3 className="text-base font-semibold mt-3 mb-1">
      3.5 Retenção e exclusão
    </h3>
    <p className="mb-2">
      Retemos apenas metadados mínimos e trechos necessários para exibir o
      histórico e o resumo da reunião ao próprio usuário/tenant. Você pode
      solicitar a exclusão desses dados a qualquer momento pelos canais de
      contato informados nesta página.
    </p>
    <h3 className="text-base font-semibold mt-3 mb-1">
      3.6 Revogação de acesso
    </h3>
    <p className="mb-2">
      Você pode revogar o acesso do aplicativo aos seus dados do Google a
      qualquer momento em{" "}
      <a
        className="text-blue-600 underline"
        href="https://myaccount.google.com/permissions"
        target="_blank"
        rel="noreferrer"
      >
        myaccount.google.com/permissions
      </a>
      . Após a revogação, interromperemos o acesso a novos dados. Mediante
      solicitação, excluiremos dados anteriormente armazenados.
    </p>
    <h2 className="text-lg font-semibold mt-6 mb-2">
      4. Compartilhamento de dados
    </h2>
    <p className="mb-2">
      Seus dados podem ser compartilhados apenas com o proprietário da agenda e,
      quando necessário, com prestadores de serviço envolvidos no atendimento.
      Não vendemos ou compartilhamos seus dados com terceiros para fins de
      marketing. No caso de uso de IA para sumarização, o conteúdo pode ser
      processado por um provedor escolhido pelo cliente exclusivamente para essa
      finalidade.
    </p>
    <h2 className="text-lg font-semibold mt-6 mb-2">5. Segurança</h2>
    <p className="mb-2">
      Adotamos medidas técnicas e organizacionais para proteger seus dados
      contra acesso não autorizado, uso indevido ou divulgação.
    </p>
    <h2 className="text-lg font-semibold mt-6 mb-2">6. Seus direitos</h2>
    <ul className="list-disc ml-6 mb-2">
      <li>Solicitar acesso, correção ou exclusão dos seus dados</li>
      <li>Revogar consentimento para uso dos dados</li>
      <li>Obter informações sobre o tratamento dos seus dados</li>
    </ul>
    <p className="mt-4">
      Para exercer seus direitos ou tirar dúvidas, entre em contato pelo email
      informado na página de agendamento.
    </p>
    <p className="mt-4 text-xs text-gray-500">
      Esta política pode ser atualizada periodicamente. Consulte sempre a versão
      mais recente.
    </p>
  </div>
);

export default PrivacyPolicyUser;
