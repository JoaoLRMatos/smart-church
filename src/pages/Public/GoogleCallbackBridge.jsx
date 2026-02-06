import React, { useEffect } from "react";

// This component bridges Google OAuth callback when the static host catches /api/auth/google/callback.
// It immediately redirects the browser to the real API callback endpoint, preserving the query string.
export default function GoogleCallbackBridge() {
  useEffect(() => {
    const API_BASE_URL =
      import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
    const qs = window.location.search || "";
    const target = `${API_BASE_URL}/api/auth/google/callback${qs}`;
    // Use replace to avoid keeping the SPA fallback in history
    window.location.replace(target);
  }, []);

  return (
    <div style={{ padding: 24 }}>
      Redirecionando para concluir a autenticação com o Google...
    </div>
  );
}
