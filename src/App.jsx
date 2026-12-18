import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./components/Toast";
import { Layout } from "./components/Layout";
import { RotaPrivada, RotaPublica } from "./components/RotasProtegidas";
import Login from "./pages/Login";
import Painel from "./pages/Painel";
import PainelAluno from "./pages/PainelAluno";
import Alunos from "./pages/Alunos";
import AlunoDetalhe from "./pages/AlunoDetalhe";
import AlunoForm from "./pages/AlunoForm";
import Treinos from "./pages/Treinos";
import TreinoForm from "./pages/TreinoForm";
import Exercicios from "./pages/Exercicios";
import Avisos from "./pages/Avisos";
import Planos from "./pages/Planos";
import Equipe from "./pages/Equipe";
import Perfil from "./pages/Perfil";
import NaoEncontrado from "./pages/NaoEncontrado";

function Inicio() {
  const { usuario } = useAuth();
  return usuario.perfil === "aluno" ? <PainelAluno /> : <Painel />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<RotaPublica />}>
              <Route path="/login" element={<Login />} />
            </Route>

            <Route element={<RotaPrivada />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Inicio />} />
                <Route path="/avisos" element={<Avisos />} />
                <Route path="/perfil" element={<Perfil />} />

                <Route element={<RotaPrivada perfis={["admin", "professor"]} />}>
                  <Route path="/alunos" element={<Alunos />} />
                  <Route path="/alunos/novo" element={<AlunoForm />} />
                  <Route path="/alunos/:id" element={<AlunoDetalhe />} />
                  <Route path="/treinos" element={<Treinos />} />
                  <Route path="/treinos/novo" element={<TreinoForm />} />
                  <Route path="/exercicios" element={<Exercicios />} />
                </Route>

                <Route element={<RotaPrivada perfis={["admin"]} />}>
                  <Route path="/planos" element={<Planos />} />
                  <Route path="/equipe" element={<Equipe />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<NaoEncontrado />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
