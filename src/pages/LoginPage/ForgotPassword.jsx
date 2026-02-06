import React, { useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      await res.json();
      setStatus("success");
      setMessage(
        "Se o e-mail existir, enviaremos instruções para redefinir a senha."
      );
    } catch {
      setStatus("error");
      setMessage("Ocorreu um erro. Tente novamente mais tarde.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex justify-center items-center p-4">
      <div className="max-w-md w-full bg-white shadow-lg sm:rounded-2xl p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Esqueci minha senha
        </h1>
        <p className="text-sm text-gray-600 mb-6">
          Informe seu e-mail. Se existir, enviaremos um link para você redefinir
          sua senha.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            required
            className="w-full px-4 py-3 rounded-lg bg-gray-100 border border-gray-200 focus:bg-white focus:border-blue-400 outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:bg-blue-300"
          >
            {status === "loading" ? "Enviando…" : "Enviar link"}
          </button>
        </form>
        {message && <div className="mt-4 text-sm text-gray-700">{message}</div>}
        <div className="mt-6 text-sm">
          <a href="/login" className="text-blue-600 hover:underline">
            Voltar ao login
          </a>
        </div>
      </div>
    </div>
  );
}
