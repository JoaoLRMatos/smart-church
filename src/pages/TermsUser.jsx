import React from "react";

const TermsUser = () => (
  <div className="max-w-2xl mx-auto p-6 text-gray-800">
    <h1 className="text-2xl font-bold mb-4">Termos de Uso do Usuário Final</h1>
    <p className="mb-2">
      Estes Termos de Uso regulam o acesso e uso da plataforma de agendamento
      por usuários finais (clientes).
    </p>
    <h2 className="text-lg font-semibold mt-4 mb-2">1. Aceitação dos Termos</h2>
    <p className="mb-2">
      Ao realizar um agendamento, você concorda com estes Termos e com a
      Política de Privacidade.
    </p>
    <h2 className="text-lg font-semibold mt-4 mb-2">2. Uso da Plataforma</h2>
    <ul className="list-disc ml-6 mb-2">
      <li>
        Você deve fornecer informações verdadeiras e completas ao agendar.
      </li>
      <li>O agendamento é pessoal e intransferível.</li>
      <li>É proibido usar a plataforma para fins ilícitos ou abusivos.</li>
    </ul>
    <h2 className="text-lg font-semibold mt-4 mb-2">3. Responsabilidades</h2>
    <ul className="list-disc ml-6 mb-2">
      <li>
        Você é responsável pelas informações fornecidas e por comparecer no
        horário agendado.
      </li>
      <li>O não comparecimento pode resultar em restrições futuras.</li>
    </ul>
    <h2 className="text-lg font-semibold mt-4 mb-2">4. Privacidade</h2>
    <p className="mb-2">
      Seus dados serão tratados conforme a Política de Privacidade do Usuário
      Final.
    </p>
    <h2 className="text-lg font-semibold mt-4 mb-2">5. Alterações</h2>
    <p className="mb-2">
      Estes termos podem ser alterados a qualquer momento. Consulte sempre a
      versão mais recente antes de agendar.
    </p>
    <p className="mt-4 text-xs text-gray-500">
      Em caso de dúvidas, entre em contato pelo email informado na página de
      agendamento.
    </p>
  </div>
);

export default TermsUser;
