import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/** Cabeçalho + conteúdo de cada tela logada. `voltar` mostra o botão de voltar. */
export function Pagina({ titulo, subtitulo, voltar, acoes, children }) {
  useEffect(() => {
    document.title = `${titulo} · Forja`;
  }, [titulo]);

  return (
    <div className="pagina">
      <header className="pagina-topo">
        {voltar && (
          <Link to={voltar} className="btn-icone" aria-label="Voltar">
            <ArrowLeft />
          </Link>
        )}
        <div className="pagina-titulos">
          <h1 className="display">{titulo}</h1>
          {subtitulo && <p className="muted">{subtitulo}</p>}
        </div>
        {acoes && <div className="pagina-acoes">{acoes}</div>}
      </header>
      <div className="pagina-conteudo">{children}</div>
    </div>
  );
}
