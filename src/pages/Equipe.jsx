import { useState } from "react";
import { Mail, Phone, Plus, Trash2 } from "lucide-react";
import { equipeApi } from "../api/api";
import { useApi } from "../api/useApi";
import { useAuth } from "../context/AuthContext";
import { ConfirmarDialog } from "../components/ConfirmarDialog";
import { Pagina } from "../components/Pagina";
import { useToast } from "../components/Toast";
import { Avatar, Campo, Carregando, Erro } from "../components/ui";
import { emailValido, mascaraCpf, mascaraTelefone } from "../utils";

const VAZIO = { nome: "", email: "", senha: "", telefone: "", cpf: "", administrador: false };

/** Professores e administradores da academia (só administradores). */
export default function Equipe() {
  const { usuario } = useAuth();
  const avisar = useToast();
  const lista = useApi(equipeApi.listar);
  const [novo, setNovo] = useState(false);
  const [excluir, setExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);

  async function confirmarExclusao() {
    setExcluindo(true);
    try {
      await equipeApi.excluir(excluir.id);
      avisar(`${excluir.nome} saiu da equipe.`);
      lista.recarregar();
    } catch (err) {
      avisar(err.message, "info");
    }
    setExcluindo(false);
    setExcluir(null);
  }

  const acoes = (
    <button type="button" className="btn btn-primario" onClick={() => setNovo(true)}>
      <Plus aria-hidden="true" /> <span className="some-mobile">Novo membro</span>
    </button>
  );

  return (
    <Pagina titulo="Equipe" subtitulo="Professores e administradores com acesso ao sistema." acoes={acoes}>
      <div className="pilha">
        {novo && (
          <FormMembro
            onSalvo={() => {
              setNovo(false);
              lista.recarregar();
            }}
            onCancelar={() => setNovo(false)}
          />
        )}

        {lista.carregando && !lista.dados && <Carregando />}
        {lista.erro && <Erro erro={lista.erro} onTentar={lista.recarregar} />}

        <ul className="grade-2">
          {lista.dados?.map((m) => (
            <li key={m.id} className="card membro">
              <Avatar nome={m.nome} tamanho={48} />
              <span className="membro-texto">
                <strong>{m.nome}</strong>
                <span className="badge badge-suave">{m.administrador ? "Administrador" : "Professor"}</span>
                <span className="icone-texto muted pequeno"><Mail aria-hidden="true" /> {m.email}</span>
                <span className="icone-texto muted pequeno"><Phone aria-hidden="true" /> {m.telefone || "—"}</span>
              </span>
              {m.id !== usuario.id && (
                <button type="button" className="btn-icone btn-icone-sm" onClick={() => setExcluir(m)} aria-label={`Remover ${m.nome}`}>
                  <Trash2 />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      <ConfirmarDialog
        aberto={Boolean(excluir)}
        titulo="Remover da equipe?"
        descricao={`${excluir?.nome} perde o acesso ao sistema. Esta ação não pode ser desfeita.`}
        textoConfirmar="Remover"
        perigo
        carregando={excluindo}
        onConfirmar={confirmarExclusao}
        onFechar={() => setExcluir(null)}
      />
    </Pagina>
  );
}

function FormMembro({ onSalvo, onCancelar }) {
  const avisar = useToast();
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const definir = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  async function salvar(e) {
    e.preventDefault();
    const novosErros = {};
    if (form.nome.trim().length < 3) novosErros.nome = "Informe o nome.";
    if (!emailValido(form.email)) novosErros.email = "Informe um e-mail válido.";
    if (form.senha.length < 6) novosErros.senha = "A senha precisa ter pelo menos 6 caracteres.";
    if (form.telefone.replace(/\D/g, "").length < 10) novosErros.telefone = "Informe um telefone com DDD.";
    if (form.cpf.replace(/\D/g, "").length !== 11) novosErros.cpf = "O CPF tem 11 números.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;

    setSalvando(true);
    try {
      await equipeApi.criar({ ...form, nome: form.nome.trim(), email: form.email.trim() });
      avisar(`${form.nome.trim()} entrou para a equipe.`);
      onSalvo();
    } catch (err) {
      avisar(err.message, "info");
      setSalvando(false);
    }
  }

  return (
    <form className="card pilha" onSubmit={salvar} noValidate>
      <h3 className="card-titulo">Novo membro da equipe</h3>
      <div className="grade-2">
        <Campo rotulo="Nome" obrigatorio erro={erros.nome}>
          <input className="input" value={form.nome} onChange={(e) => definir("nome", e.target.value)} aria-invalid={!!erros.nome} />
        </Campo>
        <Campo rotulo="E-mail" obrigatorio erro={erros.email}>
          <input className="input" type="email" value={form.email} onChange={(e) => definir("email", e.target.value)} aria-invalid={!!erros.email} />
        </Campo>
        <Campo rotulo="Telefone" obrigatorio erro={erros.telefone}>
          <input className="input" type="tel" value={form.telefone} onChange={(e) => definir("telefone", mascaraTelefone(e.target.value))} placeholder="(84) 99999-9999" aria-invalid={!!erros.telefone} />
        </Campo>
        <Campo rotulo="CPF" obrigatorio erro={erros.cpf}>
          <input className="input" inputMode="numeric" value={form.cpf} onChange={(e) => definir("cpf", mascaraCpf(e.target.value))} placeholder="000.000.000-00" aria-invalid={!!erros.cpf} />
        </Campo>
        <Campo rotulo="Senha inicial" obrigatorio erro={erros.senha} dica="A pessoa entra em 'Sou da equipe' com este e-mail e esta senha.">
          <input className="input" type="text" autoComplete="new-password" value={form.senha} onChange={(e) => definir("senha", e.target.value)} aria-invalid={!!erros.senha} />
        </Campo>
      </div>
      <label className="checkbox">
        <input type="checkbox" checked={form.administrador} onChange={(e) => definir("administrador", e.target.checked)} />
        Administrador (vê planos, receita e equipe, e pode excluir alunos)
      </label>
      <div className="rodape-acoes">
        <button type="button" className="btn btn-secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primario" disabled={salvando}>
          {salvando ? "Salvando..." : "Adicionar à equipe"}
        </button>
      </div>
    </form>
  );
}
