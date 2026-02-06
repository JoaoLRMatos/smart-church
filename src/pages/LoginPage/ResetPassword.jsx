import React, { useMemo, useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function ResetPassword() {
  const token = useMemo(
    () => new URLSearchParams(window.location.search).get("token"),
    []
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const canSubmit = password.length >= 8 && password === confirm && token;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Falha ao redefinir senha.");
      setStatus("success");
      setMessage("Senha redefinida com sucesso. Você já pode fazer login.");
    } catch (err) {
      setStatus("error");
      setMessage(err.message || "Ocorreu um erro. Tente novamente mais tarde.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex justify-center items-center p-4">
      <div className="max-w-md w-full bg-white shadow-lg sm:rounded-2xl p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Redefinir senha
        </h1>
        <p className="text-sm text-gray-600 mb-6">
          Defina sua nova senha abaixo.
        </p>
        {!token ? (
          <div className="text-red-600 text-sm">Token inválido.</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nova senha (mín. 8 caracteres)"
              required
              className="w-full px-4 py-3 rounded-lg bg-gray-100 border border-gray-200 focus:bg-white focus:border-blue-400 outline-none"
            />
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirme a nova senha"
              required
              className="w-full px-4 py-3 rounded-lg bg-gray-100 border border-gray-200 focus:bg-white focus:border-blue-400 outline-none"
            />
            <button
              type="submit"
              disabled={!canSubmit || status === "loading"}
              className="w-full py-3 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 disabled:bg-green-300"
            >
              {status === "loading" ? "Salvando…" : "Redefinir senha"}
            </button>
          </form>
        )}
        {message && (
          <div
            className={`mt-4 text-sm ${
              status === "error" ? "text-red-600" : "text-gray-700"
            }`}
          >
            {message}
            {status === "success" && (
              <div className="mt-4">
                <a
                  href="/login"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
                >
                  Ir para login
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
