import { Link } from "react-router-dom";
import { Marca } from "../components/ui";

export default function NaoEncontrado() {
  return (
    <div className="nao-encontrado">
      <Marca />
      <p className="display nao-encontrado-codigo">404</p>
      <h1 className="display">Página não encontrada</h1>
      <p className="muted">O endereço pode ter mudado ou não existe.</p>
      <Link to="/" className="btn btn-primario">
        Voltar ao início
      </Link>
    </div>
  );
}
