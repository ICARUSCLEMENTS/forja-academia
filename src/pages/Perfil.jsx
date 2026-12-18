import { useState } from "react";
<<<<<<< HEAD
import { Link } from "react-router-dom";
import { LogOut, ShieldCheck, Users, Wallet } from "lucide-react";
=======
import { LogOut, ShieldCheck } from "lucide-react";
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
import { authApi } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { Pagina } from "../components/Pagina";
import { useToast } from "../components/Toast";
import { UploadFoto } from "../components/UploadFoto";
import { Campo } from "../components/ui";
import { PERFIS, emailValido, mascaraTelefone } from "../utils";

const PERMISSOES = {
<<<<<<< HEAD
  admin: ["Cadastrar alunos e matrículas", "Montar treinos e exercícios", "Publicar avisos", "Excluir alunos", "Gerenciar planos e equipe"],
  professor: ["Cadastrar alunos e matrículas", "Montar treinos e exercícios", "Publicar avisos"],
  aluno: ["Ver seu plano e os seus treinos", "Registrar os treinos feitos", "Ler e curtir os avisos"],
=======
  admin: ["Cadastrar alunos e matrículas", "Renovar e cancelar planos", "Excluir alunos", "Ver planos e receita"],
  professor: ["Cadastrar alunos e matrículas", "Renovar e cancelar planos", "Ver painel e listagens"],
  aluno: ["Ver seu plano e o vencimento", "Editar seu perfil e sua foto"],
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
};

export default function Perfil() {
  const { usuario, setUsuario, sair } = useAuth();
  const avisar = useToast();
  const [form, setForm] = useState({ nome: usuario.nome, email: usuario.email, telefone: usuario.telefone ?? "", foto: usuario.foto });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);

  const definir = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  async function salvar(e) {
    e.preventDefault();
    const novosErros = {};
    if (form.nome.trim().length < 3) novosErros.nome = "Informe seu nome.";
    if (!emailValido(form.email)) novosErros.email = "Informe um e-mail válido.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;

    setSalvando(true);
    setErroGeral("");
    try {
      setUsuario(await authApi.atualizarPerfil(usuario.perfil, form));
      avisar("Perfil atualizado.");
    } catch (err) {
      setErroGeral(err.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Pagina titulo="Meu perfil" subtitulo="Seus dados de acesso ao sistema.">
      <div className="grade-perfil">
        <form className="card pilha" onSubmit={salvar} noValidate>
          {erroGeral && <div className="alerta alerta-erro">{erroGeral}</div>}
          {/* Só o aluno tem foto no backend; a equipe aparece com as iniciais */}
          {usuario.perfil === "aluno" && <UploadFoto nome={form.nome} valor={form.foto} onChange={(url) => definir("foto", url)} />}
          <Campo rotulo="Nome" erro={erros.nome}>
            <input className="input" value={form.nome} onChange={(e) => definir("nome", e.target.value)} aria-invalid={!!erros.nome} />
          </Campo>
          <Campo rotulo="E-mail" erro={erros.email}>
            <input className="input" type="email" value={form.email} onChange={(e) => definir("email", e.target.value)} aria-invalid={!!erros.email} />
          </Campo>
          <Campo rotulo="Telefone">
            <input className="input" type="tel" value={form.telefone} onChange={(e) => definir("telefone", mascaraTelefone(e.target.value))} />
          </Campo>
          <button type="submit" className="btn btn-primario" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>

        <aside className="pilha">
          <section className="card card-brilho">
            <span className="campo-rotulo">Perfil de acesso</span>
            <h3 className="display perfil-cargo">
              <ShieldCheck aria-hidden="true" /> {PERFIS[usuario.perfil]}
            </h3>
            <ul className="permissoes">
              {PERMISSOES[usuario.perfil]?.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
<<<<<<< HEAD
          {/* Atalhos do administrador (no celular, Planos e Equipe não cabem na barra inferior) */}
          {usuario.perfil === "admin" && (
            <section className="card pilha-sm">
              <span className="campo-rotulo">Gestão</span>
              <Link to="/planos" className="btn btn-secundario">
                <Wallet aria-hidden="true" /> Planos e receita
              </Link>
              <Link to="/equipe" className="btn btn-secundario">
                <Users aria-hidden="true" /> Equipe
              </Link>
            </section>
          )}
=======
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
          <button type="button" className="btn btn-fantasma-perigo" onClick={sair}>
            <LogOut aria-hidden="true" /> Sair da conta
          </button>
        </aside>
      </div>
    </Pagina>
  );
}
