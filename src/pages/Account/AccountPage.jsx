import React from "react";
import ChangePasswordForm from "../../components/Form/ChangePasswordForm";

const AccountPage = () => {
  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Minha Conta</h1>
      <section className="bg-white shadow-sm border border-gray-200 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-700">Alterar senha</h2>
        <p className="text-sm text-slate-500">
          Atualize sua senha regularmente para manter sua conta segura.
        </p>
        <ChangePasswordForm />
      </section>
    </div>
  );
};

export default AccountPage;
