import { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { exerciciosApi } from "../api/api";
import { useApi } from "../api/useApi";
import { ConfirmarDialog } from "../components/ConfirmarDialog";
import { Pagina } from "../components/Pagina";
import { useToast } from "../components/Toast";
import { ImagemExercicio } from "../components/TreinoCard";
import { UploadFoto } from "../components/UploadFoto";
import { Campo, Carregando, Erro, Vazio } from "../components/ui";

const GRUPOS = ["Peito", "Costas", "Pernas", "Ombros", "Bíceps", "Tríceps", "Abdômen", "Glúteos", "Cardio"];
const VAZIO = { nome: "", grupo: "", imagem: null, video: "" };

const normalizar = (t = "") => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Biblioteca de exercícios usada para montar os treinos (equipe). */
export default function Exercicios() {
  const avisar = useToast();
  const lista = useApi(exerciciosApi.listar);
  const [busca, setBusca] = useState("");
  const [editando, setEditando] = useState(null); // null = fechado; {} = novo; exercício = edição
  const [excluir, setExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);

  const termo = normalizar(busca);
  const visiveis = (lista.dados ?? [])
    .filter((e) => !termo || normalizar(`${e.nome} ${e.grupo}`).includes(termo))
    .sort((a, b) => a.grupo.localeCompare(b.grupo) || a.nome.localeCompare(b.nome));

  async function confirmarExclusao() {
    setExcluindo(true);
    try {
      await exerciciosApi.excluir(excluir.id);
      avisar("Exercício excluído.");
      lista.recarregar();
    } catch (err) {
      avisar(err.message, "info");
    }
    setExcluindo(false);
    setExcluir(null);
  }

  const acoes = (
    <button type="button" className="btn btn-primario" onClick={() => setEditando({})}>
      <Plus aria-hidden="true" /> <span className="some-mobile">Novo exercício</span>
    </button>
  );

  return (
    <Pagina titulo="Exercícios" subtitulo="A biblioteca usada para montar os treinos." voltar="/treinos" acoes={acoes}>
      <div className="pilha">
        {editando && (
          <FormExercicio
            key={editando.id ?? "novo"}
            inicial={editando}
            onSalvo={() => {
              setEditando(null);
              lista.recarregar();
            }}
            onCancelar={() => setEditando(null)}
          />
        )}

        <div className="busca">
          <Search className="busca-icone" aria-hidden="true" />
          <input className="input" type="search" placeholder="Buscar por nome ou grupo muscular" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar exercício" />
        </div>

        {lista.carregando && !lista.dados && <Carregando />}
        {lista.erro && <Erro erro={lista.erro} onTentar={lista.recarregar} />}
        {lista.dados && visiveis.length === 0 && (
          <Vazio titulo={busca ? "Nenhum exercício encontrado" : "Nenhum exercício cadastrado"}>
            {busca ? "Tente outro nome ou grupo." : "Cadastre os exercícios para montar os treinos."}
          </Vazio>
        )}

        <ul className="exercicios-grade">
          {visiveis.map((e) => (
            <li key={e.id} className="card exercicio-card">
              <ImagemExercicio exercicio={e} className="exercicio-foto" />
              <div className="exercicio-card-corpo">
                <span className="badge badge-suave">{e.grupo}</span>
                <strong>{e.nome}</strong>
                {e.video && (
                  <a href={e.video} target="_blank" rel="noreferrer" className="link pequeno">
                    Ver vídeo
                  </a>
                )}
                <div className="linha">
                  <button type="button" className="btn btn-secundario btn-sm" onClick={() => setEditando(e)}>
                    <Pencil aria-hidden="true" /> Editar
                  </button>
                  <button type="button" className="btn btn-fantasma-perigo btn-sm" onClick={() => setExcluir(e)}>
                    <Trash2 aria-hidden="true" /> Excluir
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <ConfirmarDialog
        aberto={Boolean(excluir)}
        titulo="Excluir exercício?"
        descricao={`"${excluir?.nome}" sai da biblioteca. Exercícios que estão em algum treino não podem ser excluídos.`}
        textoConfirmar="Excluir"
        perigo
        carregando={excluindo}
        onConfirmar={confirmarExclusao}
        onFechar={() => setExcluir(null)}
      />
    </Pagina>
  );
}

/** Cadastro e edição de um exercício (o mesmo formulário). */
function FormExercicio({ inicial, onSalvo, onCancelar }) {
  const avisar = useToast();
  const [form, setForm] = useState({ ...VAZIO, ...inicial, video: inicial.video ?? "" });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const definir = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  async function salvar(e) {
    e.preventDefault();
    const novosErros = {};
    if (form.nome.trim().length < 2) novosErros.nome = "Informe o nome do exercício.";
    if (!form.grupo.trim()) novosErros.grupo = "Informe o grupo muscular.";
    if (!form.imagem) novosErros.imagem = "Envie uma foto do exercício.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;

    setSalvando(true);
    const dados = { nome: form.nome.trim(), grupo: form.grupo.trim(), imagem: form.imagem, video: form.video.trim() || null };
    try {
      if (inicial.id) await exerciciosApi.atualizar(inicial.id, dados);
      else await exerciciosApi.criar(dados);
      avisar(inicial.id ? "Exercício atualizado." : "Exercício cadastrado.");
      onSalvo();
    } catch (err) {
      avisar(err.message, "info");
      setSalvando(false);
    }
  }

  return (
    <form className="card pilha" onSubmit={salvar} noValidate>
      <h3 className="card-titulo">{inicial.id ? "Editar exercício" : "Novo exercício"}</h3>
      <UploadFoto rotulo="Foto do exercício" nome={form.nome} valor={form.imagem} onChange={(url) => definir("imagem", url)} />
      {erros.imagem && <span className="campo-erro">{erros.imagem}</span>}

      <div className="grade-2">
        <Campo rotulo="Nome" obrigatorio erro={erros.nome}>
          <input className="input" value={form.nome} onChange={(e) => definir("nome", e.target.value)} placeholder="Supino reto" aria-invalid={!!erros.nome} />
        </Campo>
        <Campo rotulo="Grupo muscular" obrigatorio erro={erros.grupo}>
          <input className="input" list="grupos" value={form.grupo} onChange={(e) => definir("grupo", e.target.value)} placeholder="Peito" aria-invalid={!!erros.grupo} />
        </Campo>
      </div>
      <datalist id="grupos">
        {GRUPOS.map((g) => (
          <option key={g} value={g} />
        ))}
      </datalist>

      <Campo rotulo="Link do vídeo" dica="Opcional. Ex.: um vídeo no YouTube mostrando a execução.">
        <input className="input" type="url" value={form.video} onChange={(e) => definir("video", e.target.value)} placeholder="https://..." />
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
