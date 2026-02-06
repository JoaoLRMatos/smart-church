import React, { Fragment, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { useForm } from "react-hook-form";
import { registerNewTenant } from "../../services/apiService"; // Usando a função de registro

const RegisterModal = ({ isOpen, closeModal, onTenantRegistered }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const onSubmit = async (formData) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      // Normaliza campos booleanos / arrays
      formData.isManagerTenant = !!formData.isManagerTenant;
      if (formData.managerAssignmentsRaw) {
        formData.managerAssignments = formData.managerAssignmentsRaw
          .split(/[,\s]+/)
          .filter(Boolean);
      }
      await registerNewTenant(formData);
      alert("Novo cliente registrado com sucesso!");
      onTenantRegistered(); // Avisa a página pai para atualizar a lista
      reset(); // Limpa o formulário
      closeModal();
    } catch (error) {
      console.error("Erro ao registrar:", error);
      setServerError(
        error.message || "Não foi possível registrar o novo cliente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    closeModal();
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/20 backdrop-blur-xs" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl shadow-blue-200/50 transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-lg font-medium leading-6 text-gray-900"
                >
                  Registrar Novo Cliente
                </Dialog.Title>
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="mt-4 space-y-4"
                >
                  {/* Campos do Formulário de Registro */}
                  <div>
                    <label
                      htmlFor="companyName"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Nome da Empresa
                    </label>
                    <input
                      id="companyName"
                      {...register("companyName", {
                        required: "Nome da empresa é obrigatório",
                      })}
                      className="text-black font-sans ring-1 text-left px-2 ring-blue-200 focus:ring-1 focus:ring-blue-300 outline-none duration-300 rounded-md w-full h-7 shadow-md focus:shadow-lg focus:shadow-blue-400/20"
                    />
                    {errors.companyName && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.companyName.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="ownerName"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Nome do Administrador
                    </label>
                    <input
                      id="ownerName"
                      {...register("ownerName", {
                        required: "Nome do admin é obrigatório",
                      })}
                      className="text-black font-sans ring-1 text-left px-2 ring-blue-200 focus:ring-1 focus:ring-blue-300 outline-none duration-300 rounded-md w-full h-7 shadow-md focus:shadow-lg focus:shadow-blue-400/20"
                    />
                    {errors.ownerName && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.ownerName.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="ownerEmail"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Email do Administrador
                    </label>
                    <input
                      type="email"
                      id="ownerEmail"
                      {...register("ownerEmail", {
                        required: "Email é obrigatório",
                      })}
                      className="text-black font-sans ring-1 text-left px-2 ring-blue-200 focus:ring-1 focus:ring-blue-300 outline-none duration-300 rounded-md w-full h-7 shadow-md focus:shadow-lg focus:shadow-blue-400/20"
                    />
                    {errors.ownerEmail && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.ownerEmail.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Senha Provisória
                    </label>
                    <input
                      type="password"
                      id="password"
                      {...register("password", {
                        required: "Senha é obrigatória",
                      })}
                      className="text-black font-sans ring-1 text-left px-2 ring-blue-200 focus:ring-1 focus:ring-blue-300 outline-none duration-300 rounded-md w-full h-7 shadow-md focus:shadow-lg focus:shadow-blue-400/20"
                    />
                    {errors.password && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.password.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="slug"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Slug (opcional)
                    </label>
                    <input
                      id="slug"
                      {...register("slug")}
                      placeholder="ex: empresa-de-teste"
                      className="text-black font-sans ring-1 text-left px-2 ring-blue-200 
               focus:ring-1 focus:ring-blue-300 outline-none duration-300 
               rounded-md w-full h-7 shadow-md focus:shadow-lg 
               focus:shadow-blue-400/20"
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      Se deixar em branco, será gerado automaticamente.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Role do Usuário Inicial
                    </label>
                    <select
                      {...register("initialUserRole")}
                      className="text-black font-sans ring-1 text-left px-2 ring-blue-200 focus:ring-1 focus:ring-blue-300 outline-none duration-300 rounded-md w-full h-8 shadow-md focus:shadow-lg focus:shadow-blue-400/20"
                      defaultValue="admin"
                    >
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="member">Member</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      id="isManagerTenant"
                      type="checkbox"
                      {...register("isManagerTenant")}
                      className="accent-blue-600"
                    />
                    <label
                      htmlFor="isManagerTenant"
                      className="text-sm text-gray-700"
                    >
                      Marcar como Tenant Gestor
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Assignments (IDs de outros tenants separados por vírgula)
                    </label>
                    <input
                      {...register("managerAssignmentsRaw")}
                      placeholder="6521abc..., 6522def..."
                      className="text-black font-sans ring-1 text-left px-2 ring-blue-200 focus:ring-1 focus:ring-blue-300 outline-none duration-300 rounded-md w-full h-7 shadow-md focus:shadow-lg focus:shadow-blue-400/20"
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      Opcional. Pode ser configurado depois nas configurações.
                    </p>
                  </div>
                  <div className="mt-6 flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:bg-blue-300"
                    >
                      {isSubmitting ? "Registrando..." : "Registrar Cliente"}
                    </button>
                  </div>
                  {serverError && (
                    <p className="mt-4 text-center text-sm text-red-600">
                      {serverError}
                    </p>
                  )}
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default RegisterModal;
