import { Link } from "react-router-dom";
import { planosApi } from "../api/api";
import { useApi } from "../api/useApi";
import { Pagina } from "../components/Pagina";
import { Carregando, Erro } from "../components/ui";
import { duracao, moeda } from "../utils";

/** Listagem dos planos (só administradores — ver rota em App.jsx). */
export default function Planos() {
  const { dados, carregando, erro, recarregar } = useApi(planosApi.resumo);
  const receitaTotal = dados?.reduce((s, p) => s + p.receitaMensal, 0) ?? 0;

  return (
    <Pagina titulo="Planos" subtitulo="Matrículas e receita por plano.">
      {carregando && <Carregando />}
      {erro && <Erro erro={erro} onTentar={recarregar} />}
      {dados && (
        <div className="pilha">
          <div className="grade-3">
            {dados.map((p, i) => (
              <Link key={p.id} to={`/alunos?plano=${p.id}`} className={`card plano-card ${i === dados.length - 1 ? "card-brilho" : ""}`}>
                <span className="campo-rotulo">{duracao(p.dias)}</span>
                <h3 className="display plano-nome">{p.nome}</h3>
                <p className="display plano-preco">{moeda(p.preco)}</p>
                {p.descricao && <p className="muted pequeno">{p.descricao}</p>}
                <dl className="infos">
                  <div className="info">
                    <dt>Alunos</dt>
                    <dd>{p.alunos}</dd>
                  </div>
                  <div className="info">
                    <dt>Em dia</dt>
                    <dd>{p.ativos}</dd>
                  </div>
                  <div className="info">
                    <dt>Receita/mês</dt>
                    <dd>{moeda(p.receitaMensal)}</dd>
                  </div>
                </dl>
              </Link>
            ))}
          </div>
          <p className="muted">
            Receita mensal estimada: <strong className="destaque">{moeda(receitaTotal)}</strong>
          </p>
        </div>
      )}
    </Pagina>
  );
}
