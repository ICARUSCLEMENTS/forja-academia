<<<<<<< HEAD
import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { planosApi } from "../api/api";
import { useApi } from "../api/useApi";
import { ConfirmarDialog } from "../components/ConfirmarDialog";
import { Pagina } from "../components/Pagina";
import { useToast } from "../components/Toast";
import { Campo, Carregando, Erro, Info, Vazio } from "../components/ui";
import { duracao, moeda } from "../utils";

/** Planos da academia: cadastro, edição, exclusão e receita (só administradores — ver rota em App.jsx). */
export default function Planos() {
  const avisar = useToast();
  const { dados, carregando, erro, recarregar } = useApi(planosApi.resumo);
  const [editando, setEditando] = useState(null); // null = fechado; {} = novo; plano = edição
  const [excluir, setExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);
  const receitaTotal = dados?.reduce((s, p) => s + p.receitaMensal, 0) ?? 0;

  async function confirmarExclusao() {
    setExcluindo(true);
    try {
      await planosApi.excluir(excluir.id);
      avisar("Plano excluído.");
      recarregar();
    } catch (err) {
      avisar(err.message, "info"); // ex.: plano com matrículas não pode ser excluído
    }
    setExcluindo(false);
    setExcluir(null);
  }

  const acoes = (
    <button type="button" className="btn btn-primario" onClick={() => setEditando({})}>
      <Plus aria-hidden="true" /> <span className="some-mobile">Novo plano</span>
    </button>
  );

  return (
    <Pagina titulo="Planos" subtitulo="Preços, matrículas e receita por plano." acoes={acoes}>
      <div className="pilha">
        {editando && (
          <FormPlano
            key={editando.id ?? "novo"}
            inicial={editando}
            onSalvo={() => {
              setEditando(null);
              recarregar();
            }}
            onCancelar={() => setEditando(null)}
          />
        )}

        {carregando && !dados && <Carregando />}
        {erro && <Erro erro={erro} onTentar={recarregar} />}
        {dados?.length === 0 && <Vazio titulo="Nenhum plano cadastrado">Cadastre o primeiro plano para matricular alunos.</Vazio>}

        {dados?.length > 0 && (
          <>
            <div className="grade-3">
              {dados.map((p) => (
                <section key={p.id} className="card plano-card">
                  <span className="campo-rotulo">{duracao(p.dias)}</span>
                  <h3 className="display plano-nome">{p.nome}</h3>
                  <p className="display plano-preco">{moeda(p.preco)}</p>
                  {p.descricao && <p className="muted pequeno">{p.descricao}</p>}
                  <dl className="infos">
                    <Info rotulo="Alunos">{String(p.alunos)}</Info>
                    <Info rotulo="Em dia">{String(p.ativos)}</Info>
                    <Info rotulo="Receita/mês">{moeda(p.receitaMensal)}</Info>
                  </dl>
                  <div className="linha">
                    <Link to={`/alunos?plano=${p.id}`} className="link pequeno">
                      Ver alunos
                    </Link>
                    <button type="button" className="btn btn-secundario btn-sm" onClick={() => setEditando(p)}>
                      <Pencil aria-hidden="true" /> Editar
                    </button>
                    <button type="button" className="btn btn-fantasma-perigo btn-sm" onClick={() => setExcluir(p)}>
                      <Trash2 aria-hidden="true" /> Excluir
                    </button>
                  </div>
                </section>
              ))}
            </div>
            <p className="muted">
              Receita mensal estimada: <strong className="destaque">{moeda(receitaTotal)}</strong>
            </p>
          </>
        )}
      </div>

      <ConfirmarDialog
        aberto={Boolean(excluir)}
        titulo="Excluir plano?"
        descricao={`"${excluir?.nome}" deixa de existir. Planos com alunos matriculados não podem ser excluídos.`}
        textoConfirmar="Excluir"
        perigo
        carregando={excluindo}
        onConfirmar={confirmarExclusao}
        onFechar={() => setExcluir(null)}
      />
    </Pagina>
  );
}

/** Cadastro e edição de plano. A duração é em dias (30 = 1 mês). */
function FormPlano({ inicial, onSalvo, onCancelar }) {
  const avisar = useToast();
  const [form, setForm] = useState({ nome: inicial.nome ?? "", preco: inicial.preco ?? "", dias: inicial.dias ?? 30, descricao: inicial.descricao ?? "" });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const definir = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  async function salvar(e) {
    e.preventDefault();
    const novosErros = {};
    if (form.nome.trim().length < 2) novosErros.nome = "Informe o nome do plano.";
    if (!(Number(form.preco) > 0)) novosErros.preco = "Informe um valor maior que zero.";
    if (!(Number(form.dias) >= 1)) novosErros.dias = "Informe a duração em dias.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;

    setSalvando(true);
    const dados = { nome: form.nome.trim(), preco: Number(form.preco), dias: Math.round(Number(form.dias)), descricao: form.descricao.trim() };
    try {
      if (inicial.id) await planosApi.atualizar(inicial.id, dados);
      else await planosApi.criar(dados);
      avisar(inicial.id ? "Plano atualizado." : "Plano cadastrado.");
      onSalvo();
    } catch (err) {
      avisar(err.message, "info");
      setSalvando(false);
    }
  }

  return (
    <form className="card pilha" onSubmit={salvar} noValidate>
      <h3 className="card-titulo">{inicial.id ? "Editar plano" : "Novo plano"}</h3>
      <div className="grade-3">
        <Campo rotulo="Nome" obrigatorio erro={erros.nome}>
          <input className="input" value={form.nome} onChange={(e) => definir("nome", e.target.value)} placeholder="Musculação Mensal" aria-invalid={!!erros.nome} />
        </Campo>
        <Campo rotulo="Valor (R$)" obrigatorio erro={erros.preco}>
          <input className="input" type="number" min="0" step="0.01" value={form.preco} onChange={(e) => definir("preco", e.target.value)} placeholder="119.90" aria-invalid={!!erros.preco} />
        </Campo>
        <Campo rotulo="Duração (dias)" obrigatorio erro={erros.dias} dica={Number(form.dias) >= 1 ? duracao(Number(form.dias)) : "30 = 1 mês"}>
          <input className="input" type="number" min="1" step="1" value={form.dias} onChange={(e) => definir("dias", e.target.value)} aria-invalid={!!erros.dias} />
        </Campo>
      </div>
      <Campo rotulo="Descrição">
        <input className="input" value={form.descricao} onChange={(e) => definir("descricao", e.target.value)} placeholder="Acesso livre à musculação" />
      </Campo>
      <div className="rodape-acoes">
        <button type="button" className="btn btn-secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primario" disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </form>
  );
}
=======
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
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
