import { Link } from "react-router-dom";
import { AlertTriangle, ChevronRight, CircleDollarSign, Plus, UserCheck, UserPlus, Users, UserX } from "lucide-react";
import { painelApi } from "../api/api";
import { useApi } from "../api/useApi";
import { useAuth } from "../context/AuthContext";
import { Pagina } from "../components/Pagina";
import { Avatar, Carregando, Erro, StatusBadge } from "../components/ui";
import { moeda, prazo, primeiroNome } from "../utils";

function Total({ icone: Icone, rotulo, valor, detalhe, para, destaque }) {
  return (
    <Link to={para} className={`total ${destaque ? "total-destaque" : ""}`}>
      <span className="total-icone">
        <Icone aria-hidden="true" />
      </span>
      <span className="total-rotulo">{rotulo}</span>
      <strong className="display total-valor">{valor}</strong>
      {detalhe && <span className="pequeno muted">{detalhe}</span>}
    </Link>
  );
}

function ListaAlunos({ alunos, detalhe }) {
  return (
    <ul className="lista-simples">
      {alunos.map((a) => (
        <li key={a.id}>
          <Link to={`/alunos/${a.id}`} className="linha-aluno">
            <Avatar nome={a.nome} foto={a.foto} tamanho={38} />
            <span className="linha-aluno-texto">
              <strong>{a.nome}</strong>
              <span>{detalhe(a)}</span>
            </span>
            <StatusBadge status={a.status} />
            <ChevronRight className="seta" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Painel() {
  const { usuario } = useAuth();
  const { dados, carregando, erro, recarregar } = useApi(() => painelApi.resumo(usuario.perfil), [usuario.perfil]);

  const acoes = (
    <Link to="/alunos/novo" className="btn btn-primario">
      <Plus aria-hidden="true" /> Novo aluno
    </Link>
  );

  return (
    <Pagina titulo="Painel" subtitulo="Resumo da academia hoje." acoes={acoes}>
      <h2 className="display saudacao">Olá, {primeiroNome(usuario.nome)}!</h2>

      {carregando && !dados && <Carregando />}
      {erro && <Erro erro={erro} onTentar={recarregar} />}

      {dados && (
        <div className="pilha">
          <div className="totais">
            <Total icone={Users} rotulo="Total de alunos" valor={dados.total} detalhe={`${dados.semMatricula} sem matrícula`} para="/alunos" destaque />
            <Total icone={UserCheck} rotulo="Ativos" valor={dados.ativos} para="/alunos?status=ativo" />
            <Total icone={AlertTriangle} rotulo="Vencendo em 5 dias" valor={dados.vencendo} para="/alunos?status=vencendo" />
            <Total icone={UserX} rotulo="Vencidos" valor={dados.vencidos} detalhe={`${dados.cancelados} ${dados.cancelados === 1 ? "cancelado" : "cancelados"}`} para="/alunos?status=vencido" />
            {dados.receitaMensal !== null && (
              <Total icone={CircleDollarSign} rotulo="Receita mensal" valor={moeda(dados.receitaMensal)} detalhe="Planos em dia" para="/planos" />
            )}
          </div>

          <div className="grade-painel">
            <section className="card">
              <h3 className="card-titulo">Precisam de atenção</h3>
              {dados.atencao.length ? (
                <ListaAlunos alunos={dados.atencao} detalhe={(a) => `${a.plano?.nome ?? "Plano"} · ${prazo(a.diasRestantes)}`} />
              ) : (
                <p className="muted">Nenhum plano vencendo. Tudo em dia!</p>
              )}
            </section>

            <section className="card">
              <h3 className="card-titulo">Alunos por plano</h3>
              <ul className="barras">
                {dados.porPlano.map((p) => {
                  const maior = Math.max(...dados.porPlano.map((x) => x.total), 1);
                  return (
                    <li key={p.id}>
                      <span className="barras-rotulo">
                        {p.nome} <strong>{p.total}</strong>
                      </span>
                      <span className="barras-trilho">
                        <span className="barras-barra" style={{ width: `${(p.total / maior) * 100}%` }} />
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="pequeno muted">Considera alunos com plano em dia.</p>
            </section>

            <section className="card">
              <div className="entre">
                <h3 className="card-titulo">Cadastros recentes</h3>
                <Link to="/alunos?ordem=recentes" className="link pequeno">
                  Ver todos
                </Link>
              </div>
              <ListaAlunos alunos={dados.recentes} detalhe={(a) => a.plano?.nome ?? "Sem matrícula"} />
              <Link to="/alunos/novo" className="btn btn-tracejado">
                <UserPlus aria-hidden="true" /> Cadastrar aluno
              </Link>
            </section>
          </div>
        </div>
      )}
    </Pagina>
  );
}
