import React, { useState, useMemo } from "react";

// Regras de complexidade (globais para não gerar novas referências a cada render)
const complexityRegex = {
  upper: /[A-Z]/,
  lower: /[a-z]/,
  number: /\d/,
  symbol: /[^A-Za-z0-9]/,
};
import { useForm } from "react-hook-form";
import { changePassword } from "../../services/apiService";

const ChangePasswordForm = () => {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();
  const [serverMessage, setServerMessage] = useState(null);
  const [serverError, setServerError] = useState(null);

  const onSubmit = async (data) => {
    setServerMessage(null);
    setServerError(null);
    try {
      await changePassword(data.oldPassword, data.newPassword);
      setServerMessage("Senha alterada com sucesso.");
      reset();
    } catch (err) {
      setServerError(err.message || "Falha ao alterar senha.");
    }
  };

  const newPassword = watch("newPassword");

  const strength = useMemo(() => {
    if (!newPassword) return 0;
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (complexityRegex.upper.test(newPassword)) score++;
    if (complexityRegex.lower.test(newPassword)) score++;
    if (complexityRegex.number.test(newPassword)) score++;
    if (complexityRegex.symbol.test(newPassword)) score++;
    if (newPassword.length >= 12) score++; // bônus
    return Math.min(score, 6);
  }, [newPassword]);

  const strengthLabel = [
    "Muito fraca",
    "Fraca",
    "Ok",
    "Boa",
    "Forte",
    "Muito forte",
    "Excelente",
  ][strength];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
      <div>
        <label className="block text-sm font-medium mb-1">Senha atual</label>
        <input
          type="password"
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring focus:ring-blue-300"
          {...register("oldPassword", { required: "Informe a senha atual." })}
        />
        {errors.oldPassword && (
          <p className="text-red-500 text-xs mt-1">
            {errors.oldPassword.message}
          </p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Nova senha</label>
        <input
          type="password"
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring focus:ring-blue-300"
          {...register("newPassword", {
            required: "Informe a nova senha.",
            minLength: { value: 8, message: "Mínimo 8 caracteres." },
            validate: (v) => {
              if (!complexityRegex.upper.test(v))
                return "Inclua pelo menos 1 letra maiúscula.";
              if (!complexityRegex.lower.test(v))
                return "Inclua pelo menos 1 letra minúscula.";
              if (!complexityRegex.number.test(v))
                return "Inclua pelo menos 1 número.";
              if (!complexityRegex.symbol.test(v))
                return "Inclua pelo menos 1 símbolo.";
              return true;
            },
          })}
        />
        {newPassword && (
          <div className="mt-2 space-y-1">
            <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  strength <= 2
                    ? "bg-red-400"
                    : strength <= 3
                    ? "bg-yellow-400"
                    : strength <= 4
                    ? "bg-blue-400"
                    : "bg-blue-600"
                }`}
                style={{ width: `${(strength / 6) * 100}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Força da senha: {strengthLabel}
            </p>
            <ul className="text-[11px] text-slate-500 grid grid-cols-2 gap-x-4 list-disc list-inside">
              <li
                className={
                  complexityRegex.upper.test(newPassword) ? "text-blue-600" : ""
                }
              >
                Maiúscula
              </li>
              <li
                className={
                  complexityRegex.lower.test(newPassword) ? "text-blue-600" : ""
                }
              >
                Minúscula
              </li>
              <li
                className={
                  complexityRegex.number.test(newPassword)
                    ? "text-blue-600"
                    : ""
                }
              >
                Número
              </li>
              <li
                className={
                  complexityRegex.symbol.test(newPassword)
                    ? "text-blue-600"
                    : ""
                }
              >
                Símbolo
              </li>
            </ul>
          </div>
        )}
        {errors.newPassword && (
          <p className="text-red-500 text-xs mt-1">
            {errors.newPassword.message}
          </p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">
          Confirmar nova senha
        </label>
        <input
          type="password"
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring focus:ring-blue-300"
          {...register("confirmPassword", {
            validate: (v) => v === newPassword || "As senhas não coincidem.",
          })}
        />
        {errors.confirmPassword && (
          <p className="text-red-500 text-xs mt-1">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>
      {serverMessage && (
        <p className="text-blue-600 text-sm">{serverMessage}</p>
      )}
      {serverError && <p className="text-red-600 text-sm">{serverError}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? "Salvando..." : "Alterar senha"}
      </button>
    </form>
  );
};

export default ChangePasswordForm;
