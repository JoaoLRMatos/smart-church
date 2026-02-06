import React, { createContext, useState, useContext, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("authToken"));
  const [user, setUser] = useState(null);
  // NOVO ESTADO: Controla se a verificação inicial do token já terminou
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem("authToken");
      if (storedToken) {
        const decodedUser = jwtDecode(storedToken);
        setUser(decodedUser);
      }
    } catch (error) {
      // Se o token for inválido, limpa tudo
      localStorage.removeItem("authToken", error);
      setToken(null);
      setUser(null);
    } finally {
      // Garante que o carregamento termine, com ou sem token
      setAuthLoading(false);
    }
  }, []); // Este efeito roda apenas uma vez quando o app carrega

  const login = (newToken) => {
    localStorage.setItem("authToken", newToken);
    setToken(newToken);
    const decodedUser = jwtDecode(newToken);
    setUser(decodedUser);
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    setToken(null);
    setUser(null);
  };

  // Expõe o novo estado para o resto do app
  const value = { token, user, authLoading, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
