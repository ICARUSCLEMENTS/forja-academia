import { useEffect } from "react";
import fundo from "../assets/gym-login-bg.jpg";
import { Marca } from "./ui";

/** Tela de login: foto da academia à esquerda e formulário à direita (no celular, o formulário fica sobre a foto). */
export function LayoutAuth({ titulo, subtitulo, children }) {
  useEffect(() => {
    document.title = `${titulo} · Forja`;
  }, [titulo]);

  return (
    <div className="auth">
      <div className="auth-visual" aria-hidden="true">
        <img src={fundo} alt="" />
        <div className="auth-sombra" />
        <div className="auth-slogan">
          <p className="auth-kicker">Forja Academia</p>
          <p className="display">
            Forje sua
            <br />
            melhor versão
          </p>
        </div>
      </div>

      <div className="auth-painel">
        <Marca />
        <main className="auth-corpo">
          <h1 className="display auth-titulo">{titulo}</h1>
          <p className="muted">{subtitulo}</p>
          <div className="auth-card">{children}</div>
        </main>
      </div>
    </div>
  );
}
