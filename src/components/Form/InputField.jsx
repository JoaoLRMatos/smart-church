import React from "react";

/**
 * Componente de input reutilizável com foco em acessibilidade e feedback visual.
 * @param {string} id - O ID e o nome para o campo de input (usado no register).
 * @param {string} label - O texto a ser exibido na label do campo.
 * @param {Function} register - A função 'register' do useForm.
 * @param {object} errors - O objeto 'errors' do formState do useForm.
 * @param {string} [type="text"] - O tipo do input (ex: "text", "email", "tel").
 * @param {object} validationRules - As regras de validação para o react-hook-form.
 * @param {boolean} [disabled=false] - Controla se o campo está desabilitado.
 * @param {string} [className=""] - Classes CSS adicionais para customização.
 */
const InputField = ({
  id,
  label,
  register,
  errors,
  type = "text",
  validationRules,
  disabled = false,
  className = "",
  // allow passing additional input props like inputMode, maxLength, pattern, placeholder, etc.
  ...inputProps
}) => {
  // 1. Lógica para classes dinâmicas (feedback visual)
  const hasError = !!errors[id];

  const baseClasses =
    "mt-1 block w-full h-8 px-2 rounded-md shadow-sm duration-300 outline-none font-sans text-black";
  const ringClasses = "ring-1 focus:ring-1";
  const stateClasses = hasError
    ? "ring-red-500 focus:ring-red-600" // Borda vermelha em caso de erro
    : "ring-blue-200 focus:ring-blue-300"; // Borda padrão
  const disabledClasses = disabled
    ? "bg-gray-100 cursor-not-allowed text-gray-500"
    : "";

  const finalClassName =
    `${baseClasses} ${ringClasses} ${stateClasses} ${disabledClasses} ${className}`.trim();

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-black">
        {label}
      </label>
      <input
        type={type}
        id={id}
        {...register(id, validationRules)}
        className={finalClassName}
        disabled={disabled}
        {...inputProps}
        // 2. Atributos de acessibilidade
        aria-invalid={hasError ? "true" : "false"}
        aria-describedby={hasError ? `${id}-error` : undefined}
      />
      {hasError && (
        // 3. Conexão da mensagem de erro com o input para leitores de tela
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-sm text-red-600"
        >
          {errors[id].message}
        </p>
      )}
    </div>
  );
};

export default InputField;
