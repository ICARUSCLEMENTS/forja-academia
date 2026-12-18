import { useState } from "react";
import { Heart, Megaphone, Send, Trash2 } from "lucide-react";
import { avisosApi } from "../api/api";
import { useApi } from "../api/useApi";
import { useAuth } from "../context/AuthContext";
import { ConfirmarDialog } from "../components/ConfirmarDialog";
import { Pagina } from "../components/Pagina";
import { useToast } from "../components/Toast";
import { Carregando, Erro, Vazio } from "../components/ui";
import { data } from "../utils";

/** Mural de avisos: a equipe publica, todos leem e curtem. */
export default function Avisos() {
  const { usuario } = useAuth();
  const avisar = useToast();
  const lista = useApi(() => avisosApi.listar(usuario), [usuario]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [excluir, setExcluir] = useState(null);

  const equipe = usuario.perfil !== "aluno";
  // O autor pode apagar o próprio aviso; o administrador apaga qualquer um
  const podeExcluir = (aviso) => usuario.perfil === "admin" || (equipe && aviso.id_instrutor === usuario.id);

  async function publicar(e) {
    e.preventDefault();
    if (!texto.trim()) return;
    setEnviando(true);
    try {
      await avisosApi.criar(texto.trim());
      setTexto("");
      avisar("Aviso publicado.");
      lista.recarregar();
    } catch (err) {
      avisar(err.message, "info");
    }
    setEnviando(false);
  }

  async function curtir(aviso) {
    try {
      if (aviso.minhaCurtida) await avisosApi.descurtir(aviso.minhaCurtida);
      else await avisosApi.curtir(aviso.id);
      lista.recarregar();
    } catch (err) {
      avisar(err.message, "info");
    }
  }

  async function confirmarExclusao() {
    setEnviando(true);
    try {
      await avisosApi.excluir(excluir.id);
      avisar("Aviso excluído.");
      lista.recarregar();
    } catch (err) {
      avisar(err.message, "info");
    }
    setEnviando(false);
    setExcluir(null);
  }

  return (
    <Pagina titulo="Avisos" subtitulo={equipe ? "Recados da equipe para os alunos." : "Recados da equipe da academia."}>
      <div className="pilha form-largo">
        {equipe && (
          <form className="card pilha-sm" onSubmit={publicar}>
            <h3 className="card-titulo">Novo aviso</h3>
            <textarea className="input" rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: Feriado na segunda: a academia abre das 8h às 12h." aria-label="Texto do aviso" />
            <button type="submit" className="btn btn-primario" disabled={!texto.trim() || enviando}>
              <Send aria-hidden="true" /> Publicar
            </button>
          </form>
        )}

        {lista.carregando && !lista.dados && <Carregando />}
        {lista.erro && <Erro erro={lista.erro} onTentar={lista.recarregar} />}
        {lista.dados?.length === 0 && (
          <Vazio titulo="Nenhum aviso por enquanto">{equipe ? "Publique o primeiro recado para os alunos." : "Os recados da academia aparecem aqui."}</Vazio>
        )}

        {lista.dados?.map((aviso) => (
          <article key={aviso.id} className="card aviso">
            <div className="entre">
              <span className="icone-texto muted pequeno">
                <Megaphone aria-hidden="true" /> Equipe Forja · {data(aviso.data_criacao)}
              </span>
              {podeExcluir(aviso) && (
                <button type="button" className="btn-icone btn-icone-sm" onClick={() => setExcluir(aviso)} aria-label="Excluir aviso">
                  <Trash2 />
                </button>
              )}
            </div>
            <p className="aviso-texto">{aviso.texto}</p>
            <button type="button" className="btn btn-secundario btn-sm curtir" aria-pressed={Boolean(aviso.minhaCurtida)} onClick={() => curtir(aviso)}>
              <Heart aria-hidden="true" /> {aviso.curtidas} {aviso.curtidas === 1 ? "curtida" : "curtidas"}
            </button>
          </article>
        ))}
      </div>

      <ConfirmarDialog
        aberto={Boolean(excluir)}
        titulo="Excluir aviso?"
        descricao="O aviso e as curtidas dele serão apagados."
        textoConfirmar="Excluir"
        perigo
        carregando={enviando}
        onConfirmar={confirmarExclusao}
        onFechar={() => setExcluir(null)}
      />
    </Pagina>
  );
}
