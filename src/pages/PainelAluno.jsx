import { AlertTriangle } from "lucide-react";
import { painelApi } from "../api/api";
import { useApi } from "../api/useApi";
import { useAuth } from "../context/AuthContext";
import { Pagina } from "../components/Pagina";
<<<<<<< HEAD
import { TreinosDoAluno } from "../components/TreinosDoAluno";
=======
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
import { Carregando, Erro, Info, StatusBadge } from "../components/ui";
import { data, duracao, moeda, prazo, primeiroNome } from "../utils";

/** Mensagem conforme a situação do plano (null quando está tudo em dia). */
function avisoDoPlano(aluno) {
  if (aluno.status === "sem") return "Você ainda não tem matrícula. Procure a recepção para escolher um plano.";
  if (aluno.status === "cancelado") return "Sua matrícula está cancelada. Fale com a recepção para voltar a treinar.";
  if (aluno.status === "vencido") return `Seu plano ${prazo(aluno.diasRestantes)}. Procure a recepção para renovar.`;
  if (aluno.status === "vencendo") return `Seu plano ${prazo(aluno.diasRestantes)}. Renove para não perder nenhum treino.`;
  return null;
}

/** Tela inicial do aluno: a própria matrícula e os dados de contato. */
export default function PainelAluno() {
  const { usuario } = useAuth();
  const { dados: aluno, carregando, erro, recarregar } = useApi(() => painelApi.aluno(usuario), [usuario]);
  const aviso = aluno && avisoDoPlano(aluno);

  return (
    <Pagina titulo="Painel" subtitulo="Sua matrícula na Forja.">
      <h2 className="display saudacao">Olá, {primeiroNome(usuario.nome)}!</h2>

      {carregando && !aluno && <Carregando />}
      {erro && <Erro erro={erro} onTentar={recarregar} />}

      {aluno && (
        <div className="pilha">
          {aviso && (
            <div className="alerta alerta-aviso">
              <AlertTriangle aria-hidden="true" /> {aviso}
            </div>
          )}

          <div className="grade-2">
            <section className="card card-brilho">
              <div className="entre">
                <span className="campo-rotulo">Meu plano</span>
                <StatusBadge status={aluno.status} />
              </div>
              {aluno.plano ? (
                <>
                  <h3 className="display plano-nome">{aluno.plano.nome}</h3>
                  <p className="display plano-preco">{moeda(aluno.plano.preco)}</p>
                  <dl className="infos">
                    <Info rotulo="Duração">{duracao(aluno.plano.dias)}</Info>
                    <Info rotulo="Início">{data(aluno.inicio)}</Info>
                    <Info rotulo="Vencimento">
                      {aluno.status === "cancelado" ? "Matrícula cancelada" : `${data(aluno.vencimento)} · ${prazo(aluno.diasRestantes)}`}
                    </Info>
                  </dl>
                </>
              ) : (
                <p className="muted">Nenhum plano por enquanto.</p>
              )}
            </section>

            <section className="card">
              <h3 className="card-titulo">Meus dados</h3>
              <dl className="infos">
                <Info rotulo="E-mail">{usuario.email}</Info>
                <Info rotulo="Telefone">{usuario.telefone}</Info>
                <Info rotulo="Sexo">{usuario.sexo}</Info>
              </dl>
            </section>
          </div>
<<<<<<< HEAD

          <TreinosDoAluno idAluno={usuario.id} />
=======
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
        </div>
      )}
    </Pagina>
  );
}
