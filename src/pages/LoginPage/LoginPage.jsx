import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { loginUser } from "../../services/Login/loginService.js";

// --- Ícones como Componentes Reutilizáveis ---
const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 533.5 544.3">
    <path
      fill="#4285f4"
      d="M533.5 278.4c0-18.5-1.5-37.1-4.7-55.3H272.1v104.8h147c-6.1 33.8-25.7 63.7-54.4 82.7v68h87.7c51.5-47.4 81.1-117.4 81.1-200.2z"
    />
    <path
      fill="#34a853"
      d="M272.1 544.3c73.4 0 135.3-24.1 180.4-65.7l-87.7-68c-24.4 16.6-55.9 26-92.7 26-71 0-131.2-47.9-152.8-112.3H28.9v70.1c46.2 91.9 140.3 154.9 243.2 154.9z"
    />
    <path
      fill="#fbbc04"
      d="M119.3 324.3c-11.4-33.8-11.4-70.4 0-104.2V150H28.9c-38.6 76.9-38.6 167.5 0 244.4l90.4-70.1z"
    />
    <path
      fill="#ea4335"
      d="M272.1 107.7c38.8-.6 76.3 14 104.4 40.8l77.7-77.7C405 24.6 342.1-4.5 272.1 0 169.2 0 75.1 63 28.9 150l90.4 70.1c21.5-64.5 81.8-112.4 152.8-112.4z"
    />
  </svg>
);

const LoginIcon = () => (
  <svg
    className="w-6 h-6 -ml-2"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="8.5" cy="7" r="4" />
    <path d="M20 8v6M23 11h-6" />
  </svg>
);

// --- Componente de Input Reutilizável ---
const InputField = ({
  id,
  type,
  placeholder,
  register,
  errors,
  validationRules,
}) => {
  const hasError = !!errors[id];
  return (
    <div className="w-full">
      <input
        type={type}
        placeholder={placeholder}
        {...register(id, validationRules)}
        className={`w-full px-6 py-3 rounded-lg font-medium bg-gray-100 border placeholder-gray-500 text-sm focus:outline-none focus:bg-white transition-all duration-300 ${
          hasError
            ? "border-red-500 focus:border-red-600"
            : "border-gray-200 focus:border-blue-400"
        }`}
        aria-invalid={hasError}
      />
      {hasError && (
        <p className="text-red-500 text-xs mt-1">{errors[id].message}</p>
      )}
    </div>
  );
};

// --- Componente Principal da Página de Login ---
const LoginPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const navigate = useNavigate();
  const { login } = useAuth();

  const onSubmit = async (data) => {
    setIsLoading(true);
    setServerError(null);
    try {
      const result = await loginUser(data);
      login(result.token); // Salva o token no contexto
      navigate("/admin"); // Redireciona após o sucesso
    } catch (error) {
      console.error("Erro no login:", error);
      setServerError(
        error.message || "Credenciais inválidas. Tente novamente."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex justify-center items-center p-4">
      <div className="max-w-screen-xl w-full m-0 sm:m-10 bg-white shadow-lg sm:rounded-2xl flex justify-center flex-1">
        {/* Seção do Formulário */}
        <div className="lg:w-1/2 xl:w-5/12 p-6 sm:p-12">
          <div className="flex flex-col items-center">
            {/* É recomendado hospedar sua logo em um serviço de CDN */}
            <img className="h-24" src="/Epafras5.png" alt="epafras-logo" />
            <div className="text-center mt-4">
              <h1 className="text-2xl xl:text-3xl font-extrabold text-gray-800">
                Acessar Painel
              </h1>
              <p className="text-sm text-gray-500 mt-2">
                Bem-vindo de volta! Faça login para continuar.
              </p>
            </div>
          </div>

          <div className="w-full flex-1 mt-8">
            <div className="my-8 border-b text-center">
              <div className="leading-none px-2 inline-block text-base text-gray-700 tracking-wide font-semibold bg-white transform translate-y-1/2">
                Entre com seu e-mail
              </div>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mx-auto max-w-xs space-y-5"
            >
              <InputField
                id="email"
                type="email"
                placeholder="Email"
                register={register}
                errors={errors}
                validationRules={{
                  required: "Email é obrigatório",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Endereço de email inválido",
                  },
                }}
              />
              <InputField
                id="password"
                type="password"
                placeholder="Senha"
                register={register}
                errors={errors}
                validationRules={{ required: "Senha é obrigatória" }}
              />

              {serverError && (
                <p className="text-red-500 text-xs text-center">
                  {serverError}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="mt-5 tracking-wide font-semibold bg-green-500 text-white w-full py-3 rounded-lg hover:bg-green-600 transition-all duration-300 ease-in-out flex items-center justify-center focus:shadow-outline focus:outline-none disabled:bg-green-300 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                ) : (
                  <>
                    <LoginIcon />
                    <span className="ml-2">Entrar</span>
                  </>
                )}
              </button>

              <div className="text-right mt-2">
                <a
                  href="/forgot-password"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Esqueci minha senha
                </a>
              </div>

              <p className="mt-6 text-xs text-gray-600 text-center space-y-1">
                <span>
                  Ao continuar, você concorda com nossos{" "}
                  <a
                    href="/terms"
                    className="border-b border-gray-500 border-dotted hover:text-green-600"
                  >
                    Termos de Serviço
                  </a>{" "}
                  e nossa{" "}
                  <a
                    href="/privacy"
                    className="border-b border-gray-500 border-dotted hover:text-green-600"
                  >
                    Política de Privacidade
                  </a>
                  .
                </span>
                <br />
                <a
                  href="/delete-data"
                  className="border-b border-gray-500 border-dotted hover:text-green-600"
                >
                  Solicitar exclusão de dados
                </a>
              </p>
            </form>
          </div>
        </div>

        {/* Seção da Imagem removida para um visual mais limpo */}
      </div>
    </div>
  );
};

export default LoginPage;
