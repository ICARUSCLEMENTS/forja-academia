import { useState } from "react";
import { Link } from "react-router-dom";
import { Dumbbell, Plus, Trash2 } from "lucide-react";
import { treinosApi } from "../api/api";
import { useApi } from "../api/useApi";
import { ConfirmarDialog } from "../components/ConfirmarDialog";
import { Pagina } from "../components/Pagina";
import { useToast } from "../components/Toast";
import { TreinoCard } from "../components/TreinoCard";
import { Carregando, Erro, Vazio } from "../components/ui";

const ABAS = [
  { id: "modelos", rotulo: "Modelos da academia" },
  { id: "alunos", rotulo: "Treinos de alunos" },
];

/** Todos os treinos (equipe): os modelos e os personalizados de cada aluno. */
export default function Treinos() {
  const avisar = useToast();
  const lista = useApi(treinosApi.listar);
  const [aba, setAba] = useState("modelos");
  const [excluir, setExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);

  const visiveis = (lista.dados ?? []).filter((t) => (aba === "modelos" ? t.padrao : !t.padrao));
  const conta = (padrao) => (lista.dados ?? []).filter((t) => t.padrao === padrao).length;

  async function confirmarExclusao() {
    setExcluindo(true);
    try {
      await treinosApi.excluir(excluir.id);
      avisar("Treino excluído.");
      lista.recarregar();
    } catch (err) {
      avisar(err.message, "info");
    }
    setExcluindo(false);
    setExcluir(null);
  }

  const acoes = (
    <>
      <Link to="/exercicios" className="btn btn-secundario">
        <Dumbbell aria-hidden="true" /> <span className="some-mobile">Exercícios</span>
      </Link>
      <Link to="/treinos/novo" className="btn btn-primario">
        <Plus aria-hidden="true" /> <span className="some-mobile">Novo treino</span>
      </Link>
    </>
  );

  return (
    <Pagina titulo="Treinos" subtitulo="Monte modelos e atribua aos alunos pela ficha de cada um." acoes={acoes}>
      <div className="pilha">
        <div className="chips" role="tablist" aria-label="Tipo de treino">
          {ABAS.map((a) => (
            <button key={a.id} type="button" role="tab" aria-selected={aba === a.id} className="chip" onClick={() => setAba(a.id)}>
              {a.rotulo}
              {lista.dados && <span className="chip-num">{conta(a.id === "modelos")}</span>}
            </button>
          ))}
        </div>

        {lista.carregando && !lista.dados && <Carregando />}
        {lista.erro && <Erro erro={lista.erro} onTentar={lista.recarregar} />}
        {lista.dados && visiveis.length === 0 && (
          <Vazio
            titulo={aba === "modelos" ? "Nenhum modelo de treino" : "Nenhum treino de aluno"}
            acao={
              <Link to="/treinos/novo" className="btn btn-primario">
                Montar um treino
              </Link>
            }
          >
            {aba === "modelos" ? "Modelos podem ser atribuídos a vários alunos." : "Treinos personalizados aparecem aqui e na ficha do aluno."}
          </Vazio>
        )}

        <div className="grade-2">
          {visiveis.map((t) => (
            <TreinoCard
              key={t.id}
              treino={t}
              acoes={
                <button type="button" className="btn-icone btn-icone-sm" onClick={() => setExcluir(t)} aria-label={`Excluir o treino ${t.nome}`}>
                  <Trash2 />
                </button>
              }
            />
          ))}
        </div>
      </div>

      <ConfirmarDialog
        aberto={Boolean(excluir)}
        titulo="Excluir treino?"
        descricao={`"${excluir?.nome}" será apagado com os exercícios e as séries dele.`}
        textoConfirmar="Excluir"
        perigo
        carregando={excluindo}
        onConfirmar={confirmarExclusao}
        onFechar={() => setExcluir(null)}
      />
    </Pagina>
  );
}
