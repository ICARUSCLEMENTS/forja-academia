import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Ban, Mail, Phone, RefreshCw, Trash2 } from "lucide-react";
import { alunosApi } from "../api/api";
import { useApi } from "../api/useApi";
import { useAuth } from "../context/AuthContext";
import { ConfirmarDialog } from "../components/ConfirmarDialog";
import { Pagina } from "../components/Pagina";
<<<<<<< HEAD
import { TreinosDoAluno } from "../components/TreinosDoAluno";
=======
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
import { useToast } from "../components/Toast";
import { Avatar, Carregando, Erro, Info, StatusBadge } from "../components/ui";
import { data, duracao, moeda, prazo } from "../utils";

// Textos das confirmações de cada ação
const DIALOGOS = {
  renovar: {
    titulo: "Renovar o plano?",
    descricao: (a) => `Registra o pagamento de hoje e estende o vencimento de ${a.nome} por mais ${duracao(a.plano.dias)}.`,
    textoConfirmar: "Renovar",
  },
  cancelar: {
    titulo: "Cancelar a matrícula?",
    descricao: (a) => `${a.nome} ficará sem plano. O sistema ainda não permite reativar uma matrícula cancelada.`,
    textoConfirmar: "Cancelar matrícula",
    perigo: true,
  },
  excluir: {
    titulo: "Excluir aluno?",
    descricao: (a) => `Os dados e a matrícula de ${a.nome} serão apagados. Esta ação não pode ser desfeita.`,
    textoConfirmar: "Excluir",
    perigo: true,
  },
};

export default function AlunoDetalhe() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const avisar = useToast();
  const { dados: aluno, carregando, erro, recarregar } = useApi(() => alunosApi.buscar(id), [id]);
  const [confirmar, setConfirmar] = useState(null); // "renovar" | "cancelar" | "excluir"
  const [ocupado, setOcupado] = useState(false);
  const [planoId, setPlanoId] = useState("");

  /** Roda uma ação, mostra o aviso e recarrega o aluno (ou volta para a lista, ao excluir). */
  async function executar(acao) {
    setOcupado(true);
    try {
      if (acao === "excluir") {
        await alunosApi.excluir(id);
        avisar(`${aluno.nome} foi removido(a).`);
        return navigate("/alunos", { replace: true });
      }
      if (acao === "renovar") await alunosApi.renovar(aluno.matriculaId);
      if (acao === "cancelar") await alunosApi.cancelar(aluno.matriculaId);
      if (acao === "matricular") await alunosApi.matricular(id, Number(planoId));
      avisar({ renovar: "Plano renovado.", cancelar: "Matrícula cancelada.", matricular: "Matrícula criada." }[acao]);
      recarregar();
    } catch (err) {
      avisar(err.message, "info");
    }
    setOcupado(false);
    setConfirmar(null);
  }

  const podeExcluir = usuario.perfil === "admin";
  const matriculaAtiva = aluno?.matriculaId && aluno.status !== "cancelado";

  const acoes = aluno && (
    <>
      {podeExcluir && (
        <button type="button" className="btn btn-fantasma-perigo" onClick={() => setConfirmar("excluir")}>
          <Trash2 aria-hidden="true" /> <span className="some-mobile">Excluir</span>
        </button>
      )}
      {matriculaAtiva && aluno.plano && (
        <button type="button" className="btn btn-primario" onClick={() => setConfirmar("renovar")}>
          <RefreshCw aria-hidden="true" /> <span className="some-mobile">Renovar plano</span>
        </button>
      )}
    </>
  );

  const dialogo = confirmar && aluno ? DIALOGOS[confirmar] : null;

  return (
    <Pagina titulo={aluno?.nome ?? "Aluno"} voltar="/alunos" acoes={acoes}>
      {carregando && !aluno && <Carregando />}
      {erro && <Erro erro={erro} onTentar={erro.status === 404 ? null : recarregar} />}

      {aluno && (
        <div className="pilha">
          <section className="card card-brilho perfil-topo">
            <Avatar nome={aluno.nome} foto={aluno.foto} tamanho={104} />
            <div className="pilha-sm">
              <div className="linha">
                <StatusBadge status={aluno.status} />
              </div>
              <h2 className="display perfil-nome">{aluno.nome}</h2>
              <div className="linha muted pequeno">
                <span className="icone-texto"><Mail aria-hidden="true" /> {aluno.email}</span>
                <span className="icone-texto"><Phone aria-hidden="true" /> {aluno.telefone || "—"}</span>
              </div>
            </div>
          </section>

          <div className="grade-2">
            <section className="card pilha-sm">
              <h3 className="card-titulo">Plano</h3>
              {aluno.matriculaId ? (
                <dl className="infos">
                  <Info rotulo="Plano">{aluno.plano?.nome}</Info>
                  <Info rotulo="Valor">{aluno.plano && `${moeda(aluno.plano.preco)} · ${duracao(aluno.plano.dias)}`}</Info>
                  <Info rotulo="Início">{data(aluno.inicio)}</Info>
                  <Info rotulo="Vencimento">
                    {aluno.status === "cancelado" ? "Matrícula cancelada" : `${data(aluno.vencimento)} · ${prazo(aluno.diasRestantes)}`}
                  </Info>
                </dl>
              ) : (
                // Aluno sem matrícula: escolhe um plano aqui mesmo
                <form
                  className="pilha-sm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    executar("matricular");
                  }}
                >
                  <p className="muted">Este aluno ainda não tem matrícula.</p>
                  <select className="input" value={planoId} onChange={(e) => setPlanoId(e.target.value)} aria-label="Plano">
                    <option value="">Escolha um plano</option>
                    {aluno.planosDisponiveis.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome} · {moeda(p.preco)}
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="btn btn-primario" disabled={!planoId || ocupado}>
                    {ocupado ? "Matriculando..." : "Matricular"}
                  </button>
                </form>
              )}
              {matriculaAtiva && (
                <button type="button" className="btn btn-fantasma-perigo btn-sm" onClick={() => setConfirmar("cancelar")}>
                  <Ban aria-hidden="true" /> Cancelar matrícula
                </button>
              )}
            </section>

            <section className="card">
              <h3 className="card-titulo">Dados pessoais</h3>
              <dl className="infos">
                <Info rotulo="Sexo">{aluno.sexo}</Info>
                <Info rotulo="CPF">{aluno.cpf}</Info>
                <Info rotulo="Telefone">{aluno.telefone}</Info>
                <Info rotulo="E-mail">{aluno.email}</Info>
              </dl>
            </section>
          </div>
<<<<<<< HEAD

          <TreinosDoAluno idAluno={aluno.id} equipe />
=======
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
        </div>
      )}

      <ConfirmarDialog
        aberto={Boolean(dialogo)}
        titulo={dialogo?.titulo}
        descricao={dialogo?.descricao(aluno)}
        textoConfirmar={dialogo?.textoConfirmar}
        perigo={dialogo?.perigo}
        carregando={ocupado}
        onConfirmar={() => executar(confirmar)}
        onFechar={() => setConfirmar(null)}
      />
    </Pagina>
  );
}
