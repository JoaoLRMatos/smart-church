import React from "react";
import { useAuth } from "../../context/AuthContext";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const { user, authLoading } = useAuth(); // Pega o novo estado de carregamento
  const location = useLocation();

  // Se a verificação inicial ainda está acontecendo, mostra uma mensagem de carregamento
  if (authLoading) {
    return <div className="text-center p-8">Verificando autenticação...</div>;
  }

  // Se a verificação terminou e NÃO há usuário, redireciona para o login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Se a verificação terminou e HÁ um usuário, mostra a página protegida
  return children;
};

export default ProtectedRoute;
