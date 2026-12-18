import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
<<<<<<< HEAD
import { Dumbbell, LayoutDashboard, LogOut, Megaphone, ShieldCheck, UserRound, Users, Wallet } from "lucide-react";
=======
import { LayoutDashboard, LogOut, UserRound, Users, Wallet } from "lucide-react";
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
import { useAuth } from "../context/AuthContext";
import { PERFIS, primeiroNome } from "../utils";
import { ConfirmarDialog } from "./ConfirmarDialog";
import { useToast } from "./Toast";
import { Avatar, Marca } from "./ui";

const MENU = [
  { to: "/", rotulo: "Painel", icone: LayoutDashboard, end: true },
  { to: "/alunos", rotulo: "Alunos", icone: Users, perfis: ["admin", "professor"] },
<<<<<<< HEAD
  { to: "/treinos", rotulo: "Treinos", icone: Dumbbell, perfis: ["admin", "professor"] },
  { to: "/avisos", rotulo: "Avisos", icone: Megaphone },
  // soDesktop: no celular a barra inferior não comporta tudo; o admin chega aqui pela tela de Perfil
  { to: "/planos", rotulo: "Planos", icone: Wallet, perfis: ["admin"], soDesktop: true },
  { to: "/equipe", rotulo: "Equipe", icone: ShieldCheck, perfis: ["admin"], soDesktop: true },
=======
  { to: "/planos", rotulo: "Planos", icone: Wallet, perfis: ["admin"] },
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
  { to: "/perfil", rotulo: "Perfil", icone: UserRound },
];

/** Estrutura das telas logadas: menu lateral (desktop) ou barra inferior (celular). */
export function Layout() {
  const { usuario, sair } = useAuth();
  const navigate = useNavigate();
  const avisar = useToast();
  const [confirmarSaida, setConfirmarSaida] = useState(false);
  const [saindo, setSaindo] = useState(false);

  const itens = MENU.filter((i) => !i.perfis || i.perfis.includes(usuario.perfil));

  async function fazerLogout() {
    setSaindo(true);
    await sair();
    avisar("Você saiu da sua conta.", "info");
    navigate("/login", { replace: true });
  }

<<<<<<< HEAD
  const links = (classe, celular = false) =>
    itens.filter((item) => !(celular && item.soDesktop)).map((item) => (
=======
  const links = (classe) =>
    itens.map((item) => (
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
      <NavLink key={item.to} to={item.to} end={item.end} className={classe}>
        <item.icone aria-hidden="true" />
        <span>{item.rotulo}</span>
      </NavLink>
    ));

  return (
    <div className="app">
      <aside className="menu-lateral">
        <Marca />
        <Link to="/perfil" className="usuario">
          <Avatar nome={usuario.nome} foto={usuario.foto} tamanho={46} />
          <span>
            <strong>{primeiroNome(usuario.nome)}</strong>
            <small>{PERFIS[usuario.perfil]}</small>
          </span>
        </Link>
        <nav className="menu-links" aria-label="Menu principal">
          {links("menu-link")}
        </nav>
        <button type="button" className="btn-sair" onClick={() => setConfirmarSaida(true)}>
          <LogOut aria-hidden="true" /> Sair
        </button>
      </aside>

      {/* Celular: barra superior com marca e botão de sair */}
      <header className="topo-mobile">
        <Marca />
        <button type="button" className="btn-icone" onClick={() => setConfirmarSaida(true)} aria-label="Sair da conta">
          <LogOut />
        </button>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>

      <nav className="menu-inferior" aria-label="Navegação">
<<<<<<< HEAD
        {links("menu-inferior-link", true)}
=======
        {links("menu-inferior-link")}
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
      </nav>

      <ConfirmarDialog
        aberto={confirmarSaida}
        titulo="Sair da conta?"
        descricao="Você precisará entrar novamente para acessar o sistema."
        textoConfirmar="Sair"
        perigo
        carregando={saindo}
        onConfirmar={fazerLogout}
        onFechar={() => setConfirmarSaida(false)}
      />
    </div>
  );
}
