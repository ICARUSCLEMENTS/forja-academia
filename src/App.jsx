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
<<<<<<< HEAD
import Treinos from "./pages/Treinos";
import TreinoForm from "./pages/TreinoForm";
import Exercicios from "./pages/Exercicios";
import Avisos from "./pages/Avisos";
import Planos from "./pages/Planos";
import Equipe from "./pages/Equipe";
=======
import Planos from "./pages/Planos";
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
import Perfil from "./pages/Perfil";
import NaoEncontrado from "./pages/NaoEncontrado";

/** A tela inicial muda com o perfil: o aluno vê a própria matrícula; a equipe, os totais. */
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
            {/* Públicas: quem já está logado é levado ao painel */}
            <Route element={<RotaPublica />}>
              <Route path="/login" element={<Login />} />
            </Route>

            {/* Privadas: exigem login */}
            <Route element={<RotaPrivada />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Inicio />} />
<<<<<<< HEAD
                <Route path="/avisos" element={<Avisos />} />
=======
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
                <Route path="/perfil" element={<Perfil />} />

                {/* Só a equipe (administrador e professor) */}
                <Route element={<RotaPrivada perfis={["admin", "professor"]} />}>
                  <Route path="/alunos" element={<Alunos />} />
                  <Route path="/alunos/novo" element={<AlunoForm />} />
                  <Route path="/alunos/:id" element={<AlunoDetalhe />} />
<<<<<<< HEAD
                  <Route path="/treinos" element={<Treinos />} />
                  <Route path="/treinos/novo" element={<TreinoForm />} />
                  <Route path="/exercicios" element={<Exercicios />} />
=======
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
                </Route>

                {/* Só administradores */}
                <Route element={<RotaPrivada perfis={["admin"]} />}>
                  <Route path="/planos" element={<Planos />} />
<<<<<<< HEAD
                  <Route path="/equipe" element={<Equipe />} />
=======
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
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
