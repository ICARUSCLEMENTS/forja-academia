import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronRight, Plus, Search, X } from "lucide-react";
import { alunosApi, planosApi } from "../api/api";
import { useApi } from "../api/useApi";
import { Pagina } from "../components/Pagina";
import { Avatar, Carregando, Erro, StatusBadge, Vazio } from "../components/ui";
import { data, prazo } from "../utils";

const ABAS = [
  { id: "", rotulo: "Todos", chave: "todos" },
  { id: "ativo", rotulo: "Ativos", chave: "ativo" },
  { id: "vencendo", rotulo: "Vencendo", chave: "vencendo" },
  { id: "vencido", rotulo: "Vencidos", chave: "vencido" },
  { id: "cancelado", rotulo: "Cancelados", chave: "cancelado" },
  { id: "sem", rotulo: "Sem matrícula", chave: "sem" },
];

export default function Alunos() {
  // Os filtros ficam na URL: dá para recarregar ou compartilhar a busca
  const [params, setParams] = useSearchParams();
  const filtros = {
    busca: params.get("busca") ?? "",
    status: params.get("status") ?? "",
    plano: params.get("plano") ?? "",
    ordem: params.get("ordem") ?? "nome",
  };
  const [texto, setTexto] = useState(filtros.busca);

  const alunos = useApi(() => alunosApi.listar(filtros), [params.toString()]);
  const planos = useApi(planosApi.listar);

  function filtrar(campo, valor) {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(campo, valor);
    else novos.delete(campo);
    setParams(novos, { replace: true });
  }

  // Espera o usuário parar de digitar (300 ms) antes de buscar
  useEffect(() => {
    if (texto === filtros.busca) return;
    const t = setTimeout(() => filtrar("busca", texto.trim()), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto]);

  function limpar() {
    setTexto("");
    setParams({}, { replace: true });
  }

  const temFiltro = filtros.busca || filtros.status || filtros.plano;
  const lista = alunos.dados?.itens ?? [];
  const contagem = alunos.dados?.contagem;

  const acoes = (
    <Link to="/alunos/novo" className="btn btn-primario">
      <Plus aria-hidden="true" /> <span className="some-mobile">Novo aluno</span>
    </Link>
  );

  return (
    <Pagina titulo="Alunos" subtitulo="Busque, filtre e gerencie as matrículas." acoes={acoes}>
      <div className="pilha">
        <div className="filtros">
          <div className="busca">
            <Search className="busca-icone" aria-hidden="true" />
            <input className="input" type="search" placeholder="Buscar por nome, e-mail ou telefone" value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Buscar aluno" />
            {texto && (
              <button type="button" className="btn-icone btn-icone-sm busca-limpar" onClick={() => setTexto("")} aria-label="Limpar busca">
                <X />
              </button>
            )}
          </div>

          <select className="input" value={filtros.plano} onChange={(e) => filtrar("plano", e.target.value)} aria-label="Filtrar por plano">
            <option value="">Todos os planos</option>
            {planos.dados?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>

          <select className="input" value={filtros.ordem} onChange={(e) => filtrar("ordem", e.target.value === "nome" ? "" : e.target.value)} aria-label="Ordenar">
            <option value="nome">Ordem: nome (A–Z)</option>
            <option value="recentes">Ordem: mais recentes</option>
            <option value="vencimento">Ordem: vencimento</option>
          </select>
        </div>

        <div className="chips" role="tablist" aria-label="Filtrar por situação">
          {ABAS.map((aba) => (
            <button key={aba.chave} type="button" role="tab" aria-selected={filtros.status === aba.id} className="chip" onClick={() => filtrar("status", aba.id)}>
              {aba.rotulo}
              {contagem && <span className="chip-num">{contagem[aba.chave]}</span>}
            </button>
          ))}
        </div>

        {alunos.carregando && !alunos.dados && <Carregando />}
        {alunos.erro && <Erro erro={alunos.erro} onTentar={alunos.recarregar} />}

        {alunos.dados && (
          <>
            <p className="pequeno muted" aria-live="polite">
              {lista.length} {lista.length === 1 ? "aluno encontrado" : "alunos encontrados"}
              {alunos.carregando && " · atualizando..."}
            </p>

            {lista.length === 0 ? (
              <Vazio
                titulo={temFiltro ? "Nenhum aluno encontrado" : "Nenhum aluno cadastrado"}
                acao={
                  temFiltro ? (
                    <button type="button" className="btn btn-secundario" onClick={limpar}>
                      Limpar filtros
                    </button>
                  ) : (
                    <Link to="/alunos/novo" className="btn btn-primario">
                      Cadastrar o primeiro aluno
                    </Link>
                  )
                }
              >
                {temFiltro ? "Tente outro termo ou remova os filtros." : "Os alunos cadastrados aparecem aqui."}
              </Vazio>
            ) : (
              <ul className={`lista-alunos ${alunos.carregando ? "atualizando" : ""}`}>
                {lista.map((a, i) => (
                  <li key={a.id} style={{ "--i": i }}>
                    <Link to={`/alunos/${a.id}`} className="aluno-item">
                      <Avatar nome={a.nome} foto={a.foto} tamanho={48} />
                      <span className="aluno-item-nome">
                        <strong>{a.nome}</strong>
                        <span>{a.email}</span>
                      </span>
                      <span className="aluno-item-col col-plano">
                        <span className="muted pequeno">Plano</span>
                        {a.plano?.nome ?? "—"}
                      </span>
                      <span className="aluno-item-col col-vencimento">
                        <span className="muted pequeno">Vencimento</span>
                        {a.status === "cancelado" || a.status === "sem" ? "—" : `${data(a.vencimento)} (${prazo(a.diasRestantes)})`}
                      </span>
                      <StatusBadge status={a.status} />
                      <ChevronRight className="seta" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </Pagina>
  );
}
