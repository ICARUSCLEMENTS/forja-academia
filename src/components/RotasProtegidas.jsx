import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Carregando } from "./ui";

export function RotaPrivada({ perfis }) {
  const { usuario, carregando } = useAuth();
  const location = useLocation();

  if (carregando) return <Carregando texto="Verificando sua sessão..." />;
  if (!usuario) return <Navigate to="/login" replace state={{ de: location.pathname }} />;
  if (perfis && !perfis.includes(usuario.perfil)) return <Navigate to="/" replace />;
  return <Outlet />;
}

export function RotaPublica() {
  const { usuario, carregando } = useAuth();
  const location = useLocation();
  if (carregando) return <Carregando texto="Verificando sua sessão..." />;
  if (usuario) return <Navigate to={location.state?.de ?? "/"} replace />;
  return <Outlet />;
}
