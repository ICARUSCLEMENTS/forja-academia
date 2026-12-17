import { createContext, useContext, useEffect, useState } from "react";
import { authApi, token } from "../api/api";

const AuthContext = createContext(null);

/** Guarda o usuário logado. Os tokens ficam no localStorage para manter a sessão ao recarregar. */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(() => Boolean(token.get()));

  // Ao abrir o app com um token salvo, busca quem é o usuário
  useEffect(() => {
    if (!token.get()) return;
    authApi
      .eu()
      .then(setUsuario)
      .catch(() => token.clear())
      .finally(() => setCarregando(false));
  }, []);

  // api.js dispara este evento quando a sessão expira e não dá para renovar
  useEffect(() => {
    const expirou = () => setUsuario(null);
    window.addEventListener("auth:expirou", expirou);
    return () => window.removeEventListener("auth:expirou", expirou);
  }, []);

  /** tipo: "aluno" ou "equipe". */
  async function entrar(email, senha, tipo) {
    token.set(await authApi.login(email, senha, tipo));
    try {
      setUsuario(await authApi.eu());
    } catch (erro) {
      token.clear();
      throw erro;
    }
  }

  // O backend não tem rota de logout: basta esquecer os tokens
  function sair() {
    token.clear();
    setUsuario(null);
  }

  return <AuthContext.Provider value={{ usuario, setUsuario, carregando, entrar, sair }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
