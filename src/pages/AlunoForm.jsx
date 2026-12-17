import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { alunosApi, planosApi } from "../api/api";
import { useApi } from "../api/useApi";
import { Pagina } from "../components/Pagina";
import { useToast } from "../components/Toast";
import { UploadFoto } from "../components/UploadFoto";
import { Campo, Carregando, Erro } from "../components/ui";
import { SEXOS, duracao, emailValido, mascaraCpf, mascaraTelefone, moeda } from "../utils";

const VAZIO = { foto: null, nome: "", email: "", telefone: "", cpf: "", sexo: "", senha: "", planoId: "" };

function validar(f) {
  const erros = {};
  if (f.nome.trim().length < 3) erros.nome = "Informe o nome do aluno.";
  if (!emailValido(f.email)) erros.email = "Informe um e-mail válido.";
  if (f.telefone && f.telefone.replace(/\D/g, "").length < 10) erros.telefone = "Informe um telefone com DDD.";
  if (f.cpf && f.cpf.replace(/\D/g, "").length !== 11) erros.cpf = "O CPF tem 11 números.";
  if (!f.sexo) erros.sexo = "Escolha uma opção.";
  if (f.senha.length < 6) erros.senha = "A senha precisa ter pelo menos 6 caracteres.";
  if (!f.planoId) erros.planoId = "Escolha um plano.";
  return erros;
}

/**
 * Cadastro de aluno pela equipe (/alunos/novo): cria a conta e a matrícula.
 * O backend ainda não tem rota para a equipe editar um aluno já cadastrado.
 */
export default function AlunoForm() {
  const planos = useApi(planosApi.listar);

  return (
    <Pagina titulo="Novo aluno" subtitulo="Crie a conta do aluno e a matrícula dele." voltar="/alunos">
      {planos.carregando && <Carregando />}
      {planos.erro && <Erro erro={planos.erro} onTentar={planos.recarregar} />}
      {planos.dados && <Formulario planos={planos.dados} />}
    </Pagina>
  );
}

function Formulario({ planos }) {
  const navigate = useNavigate();
  const avisar = useToast();
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);

  const definir = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const mudar = (campo) => (e) => definir(campo, e.target.value);

  async function salvar(e) {
    e.preventDefault();
    const novosErros = validar(form);
    setErros(novosErros);
    if (Object.keys(novosErros).length) {
      setErroGeral("Confira os campos destacados.");
      return;
    }

    setSalvando(true);
    setErroGeral("");
    try {
      const salvo = await alunosApi.criar({
        nome: form.nome.trim(),
        email: form.email.trim(),
        senha: form.senha,
        sexo: form.sexo,
        telefone: form.telefone || null,
        cpf: form.cpf || null,
        foto: form.foto,
        planoId: Number(form.planoId),
      });
      if (salvo.erroMatricula) avisar(`Aluno cadastrado, mas a matrícula falhou: ${salvo.erroMatricula}`, "info");
      else avisar("Aluno cadastrado com sucesso!");
      navigate(`/alunos/${salvo.id}`, { replace: true });
    } catch (err) {
      setErroGeral(err.message);
      setSalvando(false);
    }
  }

  return (
    <form className="pilha form-largo" onSubmit={salvar} noValidate>
      {erroGeral && <div className="alerta alerta-erro">{erroGeral}</div>}

      <section className="card pilha">
        <h3 className="card-titulo">Dados pessoais</h3>
        <UploadFoto nome={form.nome} valor={form.foto} onChange={(url) => definir("foto", url)} />

        <Campo rotulo="Nome completo" obrigatorio erro={erros.nome}>
          <input className="input" value={form.nome} onChange={mudar("nome")} placeholder="Nome do aluno" aria-invalid={!!erros.nome} />
        </Campo>

        <div className="grade-2">
          <Campo rotulo="Telefone" erro={erros.telefone}>
            <input className="input" type="tel" value={form.telefone} onChange={(e) => definir("telefone", mascaraTelefone(e.target.value))} placeholder="(84) 99999-9999" aria-invalid={!!erros.telefone} />
          </Campo>
          <Campo rotulo="CPF" erro={erros.cpf}>
            <input className="input" inputMode="numeric" value={form.cpf} onChange={(e) => definir("cpf", mascaraCpf(e.target.value))} placeholder="000.000.000-00" aria-invalid={!!erros.cpf} />
          </Campo>
        </div>

        <div className="campo">
          <span className="campo-rotulo">
            Sexo <span className="obrigatorio">*</span>
          </span>
          <div className="chips">
            {SEXOS.map((opcao) => (
              <button key={opcao} type="button" className="chip" aria-pressed={form.sexo === opcao} onClick={() => definir("sexo", opcao)}>
                {opcao}
              </button>
            ))}
          </div>
          {erros.sexo && <span className="campo-erro">{erros.sexo}</span>}
        </div>
      </section>

      <section className="card pilha">
        <h3 className="card-titulo">Acesso</h3>
        <div className="grade-2">
          <Campo rotulo="E-mail" obrigatorio erro={erros.email}>
            <input className="input" type="email" value={form.email} onChange={mudar("email")} placeholder="aluno@email.com" aria-invalid={!!erros.email} />
          </Campo>
          <Campo rotulo="Senha inicial" obrigatorio erro={erros.senha} dica="O aluno entra com este e-mail e esta senha.">
            <input className="input" type="text" autoComplete="new-password" value={form.senha} onChange={mudar("senha")} placeholder="Mínimo 6 caracteres" aria-invalid={!!erros.senha} />
          </Campo>
        </div>
      </section>

      <section className="card pilha">
        <h3 className="card-titulo">Plano</h3>
        <div className="campo">
          <span className="campo-rotulo">
            Plano <span className="obrigatorio">*</span>
          </span>
          {planos.length === 0 ? (
            <p className="muted">Nenhum plano cadastrado no sistema ainda.</p>
          ) : (
            <div className="planos" role="radiogroup" aria-label="Plano">
              {planos.map((p) => (
                <label key={p.id} className="plano-opcao">
                  <input type="radio" name="plano" value={p.id} checked={Number(form.planoId) === p.id} onChange={() => definir("planoId", p.id)} />
                  <span>
                    <strong>{p.nome}</strong>
                    <small>{duracao(p.dias)}</small>
                  </span>
                  <strong>{moeda(p.preco)}</strong>
                </label>
              ))}
            </div>
          )}
          {erros.planoId && <span className="campo-erro">{erros.planoId}</span>}
          <span className="campo-dica">A matrícula começa hoje; o vencimento é calculado pela duração do plano.</span>
        </div>
      </section>

      <div className="rodape-acoes">
        <Link to="/alunos" className="btn btn-secundario">
          Cancelar
        </Link>
        <button type="submit" className="btn btn-primario" disabled={salvando}>
          {salvando ? "Salvando..." : "Cadastrar aluno"}
        </button>
      </div>
    </form>
  );
}
