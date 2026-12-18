import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Plus, Trash2 } from "lucide-react";
import { historicoApi, treinosApi } from "../api/api";
import { useApi } from "../api/useApi";
import { data, hojeISO } from "../utils";
import { ConfirmarDialog } from "./ConfirmarDialog";
import { TreinoCard } from "./TreinoCard";
import { useToast } from "./Toast";
import { Carregando, Erro } from "./ui";

/**
 * Treinos e histórico de um aluno.
 * equipe = true: mostra as ações da equipe (atribuir modelo, criar e excluir treino).
 */
export function TreinosDoAluno({ idAluno, equipe = false }) {
  const avisar = useToast();
  const treinos = useApi(() => treinosApi.doAluno(idAluno), [idAluno]);
  const historico = useApi(() => historicoApi.listar(equipe ? idAluno : undefined), [idAluno, equipe]);
  const modelos = useApi(() => (equipe ? treinosApi.listar().then((ts) => ts.filter((t) => t.padrao)) : Promise.resolve([])), [equipe]);

  const [modeloId, setModeloId] = useState("");
  const [registro, setRegistro] = useState({ idTreino: "", data: hojeISO(), observacoes: "" });
  const [ocupado, setOcupado] = useState(false);
  const [confirmar, setConfirmar] = useState(null); // { tipo: "treino" | "registro", item }

  const nomeDoTreino = (id) => treinos.dados?.find((t) => t.id === id)?.nome ?? `Treino nº ${id}`;

  /** Roda a ação, mostra o aviso e recarrega a lista indicada. */
  async function executar(acao, mensagem, lista) {
    setOcupado(true);
    try {
      await acao();
      avisar(mensagem);
      lista.recarregar();
      return true;
    } catch (err) {
      avisar(err.message, "info");
      return false;
    } finally {
      setOcupado(false);
      setConfirmar(null);
    }
  }

  async function atribuir(e) {
    e.preventDefault();
    if (await executar(() => treinosApi.atribuir(modeloId, idAluno), "Treino atribuído ao aluno.", treinos)) setModeloId("");
  }

  async function registrar(e) {
    e.preventDefault();
    const ok = await executar(() => historicoApi.registrar({ idAluno, ...registro }), "Treino registrado no histórico.", historico);
    if (ok) setRegistro({ ...registro, idTreino: "", observacoes: "" });
  }

  function confirmarExclusao() {
    const { tipo, item } = confirmar;
    if (tipo === "treino") executar(() => treinosApi.excluir(item.id), "Treino excluído.", treinos);
    else executar(() => historicoApi.excluir(item.id), "Registro excluído.", historico);
  }

  return (
    <div className="pilha">
      <section className="pilha-sm">
        <div className="entre">
          <h3 className="card-titulo">Treinos</h3>
          {equipe && (
            <Link to={`/treinos/novo?aluno=${idAluno}`} className="btn btn-secundario btn-sm">
              <Plus aria-hidden="true" /> Criar treino
            </Link>
          )}
        </div>

        {/* Equipe: copiar um modelo da academia para o aluno */}
        {equipe && modelos.dados?.length > 0 && (
          <form className="linha" onSubmit={atribuir}>
            <select className="input campo-flex" value={modeloId} onChange={(e) => setModeloId(e.target.value)} aria-label="Modelo de treino">
              <option value="">Atribuir um modelo de treino...</option>
              {modelos.dados.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome} · {m.objetivo}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-primario btn-sm" disabled={!modeloId || ocupado}>
              Atribuir
            </button>
          </form>
        )}

        {treinos.carregando && !treinos.dados && <Carregando />}
        {treinos.erro && <Erro erro={treinos.erro} onTentar={treinos.recarregar} />}
        {treinos.dados?.length === 0 && <p className="muted">Nenhum treino montado ainda.</p>}
        {treinos.dados?.map((t) => (
          <TreinoCard
            key={t.id}
            treino={t}
            acoes={
              equipe && (
                <button type="button" className="btn-icone btn-icone-sm" onClick={() => setConfirmar({ tipo: "treino", item: t })} aria-label={`Excluir o treino ${t.nome}`}>
                  <Trash2 />
                </button>
              )
            }
          />
        ))}
      </section>

      <section className="card pilha-sm">
        <h3 className="card-titulo">Histórico de treinos</h3>

        {treinos.dados?.length > 0 && (
          <form className="pilha-sm" onSubmit={registrar}>
            <div className="linha">
              <select className="input campo-flex" value={registro.idTreino} onChange={(e) => setRegistro({ ...registro, idTreino: e.target.value })} aria-label="Treino feito">
                <option value="">Qual treino foi feito?</option>
                {treinos.dados.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nome}
                  </option>
                ))}
              </select>
              <input className="input campo-data" type="date" value={registro.data} max={hojeISO()} onChange={(e) => setRegistro({ ...registro, data: e.target.value })} aria-label="Data do treino" />
            </div>
            <input className="input" value={registro.observacoes} onChange={(e) => setRegistro({ ...registro, observacoes: e.target.value })} placeholder="Observações (opcional)" aria-label="Observações" />
            <button type="submit" className="btn btn-primario btn-sm" disabled={!registro.idTreino || ocupado}>
              <Check aria-hidden="true" /> Registrar treino feito
            </button>
          </form>
        )}

        {historico.carregando && !historico.dados && <Carregando />}
        {historico.erro && <Erro erro={historico.erro} onTentar={historico.recarregar} />}
        {historico.dados?.length === 0 && <p className="muted">Nenhum treino registrado.</p>}
        {historico.dados?.length > 0 && (
          <ul className="lista-simples">
            {historico.dados.map((h) => (
              <li key={h.id} className="entre historico-item">
                <span>
                  <strong>{nomeDoTreino(h.id_treino)}</strong>
                  <span className="muted pequeno"> · {data(h.data_realizacao)}</span>
                  {h.observacoes && <span className="muted pequeno historico-obs">{h.observacoes}</span>}
                </span>
                <button type="button" className="btn-icone btn-icone-sm" onClick={() => setConfirmar({ tipo: "registro", item: h })} aria-label="Excluir registro">
                  <Trash2 />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmarDialog
        aberto={Boolean(confirmar)}
        titulo={confirmar?.tipo === "treino" ? "Excluir treino?" : "Excluir registro?"}
        descricao={confirmar?.tipo === "treino" ? `O treino "${confirmar.item.nome}" sai da ficha do aluno.` : "O registro sai do histórico."}
        textoConfirmar="Excluir"
        perigo
        carregando={ocupado}
        onConfirmar={confirmarExclusao}
        onFechar={() => setConfirmar(null)}
      />
    </div>
  );
}
