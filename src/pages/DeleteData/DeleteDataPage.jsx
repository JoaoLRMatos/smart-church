// src/pages/DeleteDataPage.jsx

import React from "react";

const DeleteDataPage = () => {
  return (
    <div className="container mx-auto max-w-3xl p-4 md:p-8 bg-white shadow-md rounded-lg my-8">
      <h1 className="text-3xl font-bold mb-4">
        Solicitação de Exclusão de Dados
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Última atualização: 20 de Agosto de 2025
      </p>

      <div className="space-y-6 text-gray-700">
        <section>
          <p>
            De acordo com nossa <strong>Política de Privacidade</strong> e
            legislação aplicável, você pode solicitar a exclusão dos seus dados
            pessoais armazenados em nosso sistema a qualquer momento.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">1. Como solicitar</h2>
          <p>Para excluir seus dados, envie uma solicitação para o e-mail:</p>
          <p className="mt-2 p-2 bg-gray-100 rounded-md">
            <strong>📩 jojoaoluca02@gmail.com</strong>
          </p>
          <p className="mt-2">
            Inclua no e-mail o endereço de e-mail ou número de telefone
            associado à sua conta para identificarmos os registros.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">2. Prazos</h2>
          <p>
            Sua solicitação será processada em até{" "}
            <strong>30 dias úteis</strong>, conforme previsto pela LGPD (Lei
            Geral de Proteção de Dados).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">
            3. O que será excluído
          </h2>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Informações de cadastro (nome, e-mail, telefone).</li>
            <li>Agendamentos vinculados à sua conta.</li>
            <li>Histórico de interações via WhatsApp (se aplicável).</li>
          </ul>
          <p className="mt-2">
            Dados que sejam necessários para cumprimento de obrigações legais
            poderão ser retidos pelo período exigido pela legislação.
          </p>
        </section>
      </div>
    </div>
  );
};

export default DeleteDataPage;
