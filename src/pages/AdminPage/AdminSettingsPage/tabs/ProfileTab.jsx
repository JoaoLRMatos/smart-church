import React from "react";
import ShareLinkCard from "./ShareLinkCard";

function ProfileTab({
  tenant,
  register,
  handleSubmit,
  onProfileSubmit,
  isSaving,
  imagePreview,
  handleImageChange,
  bgImagePreview,
  handleBgImageChange,
  handleRemoveBgImage,
}) {
  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit(onProfileSubmit)}
        className="bg-white/90 p-6 rounded-2xl shadow-lg space-y-5 border"
        style={{ borderColor: "#5170ff" }}
      >
        <h2 className="text-xl font-semibold mb-4" style={{ color: "#1801ad" }}>
          Perfil Público
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              className="block text-sm font-medium"
              style={{ color: "#1801ad" }}
            >
              Nome de Exibição
            </label>
            <input
              type="text"
              {...register("displayName")}
              className="mt-1 block w-full rounded-lg border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-sm px-3 py-2 font-sans"
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium"
              style={{ color: "#1801ad" }}
            >
              Título da Página
            </label>
            <input
              type="text"
              {...register("pageTitle")}
              className="mt-1 block w-full rounded-lg border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-sm px-3 py-2 font-sans"
            />
          </div>
          <div className="md:col-span-2">
            <label
              className="block text-sm font-medium"
              style={{ color: "#1801ad" }}
            >
              Mensagem de Boas-vindas
            </label>
            <textarea
              {...register("welcomeMessage")}
              rows={3}
              className="mt-1 block w-full rounded-lg border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-sm px-3 py-2 font-sans"
            />
          </div>
          <div className="md:col-span-2">
            <label
              className="block text-sm font-medium"
              style={{ color: "#1801ad" }}
            >
              Mensaje de bienvenida (ES)
            </label>
            <textarea
              {...register("welcomeMessageEs")}
              placeholder="Opcional: mensagem específica para a página em Espanhol"
              rows={3}
              className="mt-1 block w-full rounded-lg border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-sm px-3 py-2 font-sans"
            />
            <p className="text-xs text-gray-500 mt-1">
              Se preenchido, será mostrado quando o visitante selecionar o
              idioma Espanhol.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-900">
              Duração da Reunião (min)
            </label>
            <input
              type="number"
              {...register("meetingDuration", { valueAsNumber: true })}
              className="mt-1 block w-full rounded-lg border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-sm px-3 py-2 font-sans"
            />
          </div>
          <div>
            <label
              className="flex items-center gap-1 text-sm font-medium"
              style={{ color: "#1801ad" }}
            >
              Foto de Perfil
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="mt-1 block w-full"
            />
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="mt-2 w-24 h-24 object-cover rounded-full border-2 border-blue-200 shadow"
              />
            )}
          </div>
          <div>
            <label
              className="flex items-center gap-1 text-sm font-medium"
              style={{ color: "#1801ad" }}
            >
              Cor de Fundo da Página
            </label>
            <input
              type="color"
              {...register("backgroundColor")}
              defaultValue={tenant?.publicProfile?.backgroundColor || "#e9f4fa"}
              className="mt-1 block w-24 h-10 p-0 border-none bg-transparent cursor-pointer"
            />
          </div>
          <div className="md:col-span-2">
            <label
              className="flex items-center gap-1 text-sm font-medium"
              style={{ color: "#1801ad" }}
            >
              Imagem de Fundo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleBgImageChange}
              className="mt-1 block w-full"
            />
            {(bgImagePreview || tenant?.publicProfile?.backgroundImageUrl) && (
              <div className="mt-2 flex flex-col gap-2 max-w-md">
                <img
                  src={
                    bgImagePreview || tenant?.publicProfile?.backgroundImageUrl
                  }
                  alt="Preview Background"
                  className="w-full h-40 object-cover rounded-lg border shadow"
                />
                <button
                  type="button"
                  onClick={handleRemoveBgImage}
                  className="bg-red-500 text-white rounded px-3 py-1 text-xs hover:bg-red-600 self-start transition-all"
                >
                  Remover imagem de fundo
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-end mt-4">
          <button
            type="submit"
            disabled={isSaving}
            style={{ background: "#1801ad", color: "#fff" }}
            className="font-bold py-2 px-6 rounded-lg hover:opacity-90 disabled:bg-gray-400 transition-all shadow"
          >
            {isSaving ? "Salvando..." : "Salvar Perfil"}
          </button>
        </div>
      </form>
      {tenant?.slug && <ShareLinkCard slug={tenant.slug} />}
    </div>
  );
}

export default ProfileTab;
