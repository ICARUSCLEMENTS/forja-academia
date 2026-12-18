import { createContext, useContext, useEffect, useState } from "react";
import { authApi, token } from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(() => Boolean(token.get()));

  useEffect(() => {
    if (!token.get()) return;
    authApi
      .eu()
      .then(setUsuario)
      .catch(() => token.clear())
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    const expirou = () => setUsuario(null);
    window.addEventListener("auth:expirou", expirou);
    return () => window.removeEventListener("auth:expirou", expirou);
  }, []);

  async function entrar(email, senha, tipo) {
    token.set(await authApi.login(email, senha, tipo));
    try {
      setUsuario(await authApi.eu());
    } catch (erro) {
      token.clear();
      throw erro;
    }
  }

  function sair() {
    token.clear();
    setUsuario(null);
  }

  return <AuthContext.Provider value={{ usuario, setUsuario, carregando, entrar, sair }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
