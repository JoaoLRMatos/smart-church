import React from "react";

/**
 * Componente de select (dropdown) reutilizável com foco em acessibilidade e feedback visual.
 * @param {string} id - O ID e o nome para o campo de select (usado no register).
 * @param {string} label - O texto a ser exibido na label do campo.
 * @param {Function} register - A função 'register' do useForm.
 * @param {object} errors - O objeto 'errors' do formState do useForm.
 * @param {Array<object>} options - Array de objetos para as opções. Cada objeto deve ter 'value' e 'label'.
 * @param {object} validationRules - As regras de validação para o react-hook-form.
 * @param {boolean} [disabled=false] - Controla se o campo está desabilitado.
 * @param {string} [className=""] - Classes CSS adicionais para customização.
 */
const SelectField = ({
  id,
  label,
  register,
  errors,
  options,
  validationRules,
  disabled = false,
  className = "",
  placeholder = "Selecione uma opção...",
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
    : "bg-white";

  const finalClassName =
    `${baseClasses} ${ringClasses} ${stateClasses} ${disabledClasses} ${className}`.trim();

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-black">
        {label}
      </label>
      <select
        id={id}
        {...register(id, validationRules)}
        className={finalClassName}
        disabled={disabled}
        // 2. Atributos de acessibilidade
        aria-invalid={hasError ? "true" : "false"}
        aria-describedby={hasError ? `${id}-error` : undefined}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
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

export default SelectField;
