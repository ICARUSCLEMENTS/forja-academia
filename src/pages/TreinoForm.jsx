import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { alunosApi, exerciciosApi, treinosApi } from "../api/api";
import { useApi } from "../api/useApi";
import { Pagina } from "../components/Pagina";
import { useToast } from "../components/Toast";
import { ImagemExercicio } from "../components/TreinoCard";
import { Campo, Carregando, Erro } from "../components/ui";

const OBJETIVOS = ["Hipertrofia", "Emagrecimento", "Condicionamento", "Força", "Adaptação"];

/**
 * Montagem de treino (/treinos/novo). Com ?aluno=ID já vem como treino daquele aluno;
 * sem, a pessoa escolhe entre modelo da academia e treino de um aluno.
 */
export default function TreinoForm() {
  const [params] = useSearchParams();
  const alunoInicial = params.get("aluno") ?? "";
  const exercicios = useApi(exerciciosApi.listar);
  const alunos = useApi(() => alunosApi.listar());

  return (
    <Pagina titulo="Novo treino" subtitulo="Escolha os exercícios e as séries." voltar={alunoInicial ? `/alunos/${alunoInicial}` : "/treinos"}>
      {(exercicios.carregando || alunos.carregando) && <Carregando />}
      {(exercicios.erro || alunos.erro) && <Erro erro={exercicios.erro || alunos.erro} />}
      {exercicios.dados && alunos.dados && <Formulario exercicios={exercicios.dados} alunos={alunos.dados.itens} alunoInicial={alunoInicial} />}
    </Pagina>
  );
}

function Formulario({ exercicios, alunos, alunoInicial }) {
  const navigate = useNavigate();
  const avisar = useToast();
  const [form, setForm] = useState({ nome: "", objetivo: OBJETIVOS[0], descricao: "", idAluno: alunoInicial });
  const [itens, setItens] = useState([]); // [{ idExercicio, series, peso }]
  const [escolhido, setEscolhido] = useState("");
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  const definir = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const exercicioPorId = (id) => exercicios.find((e) => e.id === id);

  function adicionar() {
    if (!escolhido) return;
    setItens([...itens, { idExercicio: Number(escolhido), series: 3, peso: 0 }]);
    setEscolhido("");
  }

  const mudarItem = (i, campo, valor) => setItens(itens.map((item, j) => (j === i ? { ...item, [campo]: valor } : item)));

  async function salvar(e) {
    e.preventDefault();
    const novosErros = {};
    if (form.nome.trim().length < 2) novosErros.nome = "Dê um nome ao treino.";
    if (!itens.length) novosErros.itens = "Adicione pelo menos um exercício.";
    else if (itens.some((i) => i.series < 1 || i.series > 10)) novosErros.itens = "Cada exercício precisa ter de 1 a 10 séries.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;

    setSalvando(true);
    try {
      await treinosApi.criar({
        idAluno: form.idAluno || null,
        nome: form.nome.trim(),
        objetivo: form.objetivo,
        descricao: form.descricao.trim() || null,
        // Todas as séries de um exercício começam com o mesmo peso
        exercicios: itens.map((i) => ({
          id_exercicio: i.idExercicio,
          series: Array.from({ length: Number(i.series) }, (_, n) => ({ numero: n + 1, peso: Number(i.peso) || 0 })),
        })),
      });
      avisar("Treino criado!");
      navigate(form.idAluno ? `/alunos/${form.idAluno}` : "/treinos", { replace: true });
    } catch (err) {
      avisar(err.message, "info");
      setSalvando(false);
    }
  }

  return (
    <form className="pilha form-largo" onSubmit={salvar} noValidate>
      <section className="card pilha">
        <h3 className="card-titulo">Treino</h3>
        <div className="grade-2">
          <Campo rotulo="Nome" obrigatorio erro={erros.nome}>
            <input className="input" value={form.nome} onChange={(e) => definir("nome", e.target.value)} placeholder="Treino A — Superiores" aria-invalid={!!erros.nome} />
          </Campo>
          <Campo rotulo="Objetivo">
            <select className="input" value={form.objetivo} onChange={(e) => definir("objetivo", e.target.value)}>
              {OBJETIVOS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Campo>
        </div>
        <Campo rotulo="Descrição">
          <textarea className="input" rows={2} value={form.descricao} onChange={(e) => definir("descricao", e.target.value)} placeholder="Intervalos, aquecimento, observações..." />
        </Campo>
        <Campo rotulo="Para quem" dica="Um modelo pode ser atribuído depois a vários alunos, pela ficha de cada um.">
          <select className="input" value={form.idAluno} onChange={(e) => definir("idAluno", e.target.value)}>
            <option value="">Modelo da academia</option>
            {alunos.map((a) => (
              <option key={a.id} value={a.id}>
                Aluno: {a.nome}
              </option>
            ))}
          </select>
        </Campo>
      </section>

      <section className="card pilha">
        <h3 className="card-titulo">Exercícios</h3>

        {exercicios.length === 0 ? (
          <p className="muted">
            Nenhum exercício cadastrado. <Link to="/exercicios" className="link">Cadastre na biblioteca</Link> primeiro.
          </p>
        ) : (
          <div className="linha">
            <select className="input campo-flex" value={escolhido} onChange={(e) => setEscolhido(e.target.value)} aria-label="Exercício">
              <option value="">Escolha um exercício...</option>
              {exercicios.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.grupo} · {e.nome}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn-secundario" onClick={adicionar} disabled={!escolhido}>
              <Plus aria-hidden="true" /> Adicionar
            </button>
          </div>
        )}

        {itens.length > 0 && (
          <ul className="treino-exercicios">
            {itens.map((item, i) => {
              const exercicio = exercicioPorId(item.idExercicio);
              return (
                <li key={i} className="treino-exercicio">
                  <ImagemExercicio exercicio={exercicio} />
                  <span className="treino-exercicio-texto">
                    <strong>{exercicio.nome}</strong>
                    <span className="muted pequeno">{exercicio.grupo}</span>
                  </span>
                  <label className="mini-campo">
                    Séries
                    <input className="input" type="number" min="1" max="10" value={item.series} onChange={(e) => mudarItem(i, "series", e.target.value)} />
                  </label>
                  <label className="mini-campo">
                    Peso (kg)
                    <input className="input" type="number" min="0" step="1" value={item.peso} onChange={(e) => mudarItem(i, "peso", e.target.value)} />
                  </label>
                  <button type="button" className="btn-icone btn-icone-sm" onClick={() => setItens(itens.filter((_, j) => j !== i))} aria-label={`Remover ${exercicio.nome}`}>
                    <Trash2 />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {erros.itens && <span className="campo-erro">{erros.itens}</span>}
      </section>

      <div className="rodape-acoes">
        <Link to={alunoInicial ? `/alunos/${alunoInicial}` : "/treinos"} className="btn btn-secundario">
          Cancelar
        </Link>
        <button type="submit" className="btn btn-primario" disabled={salvando}>
          {salvando ? "Salvando..." : "Criar treino"}
        </button>
      </div>
    </form>
  );
}
