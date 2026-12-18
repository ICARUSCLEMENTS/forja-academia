import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { LayoutAuth } from "../components/LayoutAuth";
import { Campo } from "../components/ui";
import { emailValido } from "../utils";

// O backend tem um login para alunos e outro para a equipe (professores e administradores)
const TIPOS = [
  { id: "aluno", rotulo: "Sou aluno" },
  { id: "equipe", rotulo: "Sou da equipe" },
];

export default function Login() {
  const { entrar } = useAuth();
  const [form, setForm] = useState({ email: "", senha: "", tipo: "aluno" });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [verSenha, setVerSenha] = useState(false);

  const mudar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    const novosErros = {};
    if (!emailValido(form.email)) novosErros.email = "Informe um e-mail válido.";
    if (!form.senha) novosErros.senha = "Informe sua senha.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;

    setEnviando(true);
    setErroGeral("");
    try {
      await entrar(form.email, form.senha, form.tipo); // RotaPublica leva para a página que o usuário tentou abrir
    } catch (err) {
<<<<<<< HEAD
      setErroGeral(err.message);
=======
      setErroGeral(err.message || "Não foi possível entrar. Verifique seus dados e tente novamente.");
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
      setEnviando(false);
    }
  }

  return (
    <LayoutAuth titulo="Bem-vindo de volta" subtitulo="Entre para acessar a academia.">
      <form className="form" onSubmit={enviar} noValidate>
        {erroGeral && <div className="alerta alerta-erro">{erroGeral}</div>}

        <div className="campo">
          <span className="campo-rotulo">Entrar como</span>
          <div className="chips">
            {TIPOS.map((t) => (
              <button key={t.id} type="button" className="chip" aria-pressed={form.tipo === t.id} onClick={() => setForm({ ...form, tipo: t.id })}>
                {t.rotulo}
              </button>
            ))}
          </div>
        </div>

        <Campo rotulo="E-mail" erro={erros.email}>
          <input className="input" type="email" placeholder="voce@email.com" autoComplete="email" value={form.email} onChange={mudar("email")} aria-invalid={!!erros.email} />
        </Campo>

        <Campo rotulo="Senha" erro={erros.senha}>
          <span className="input-com-botao">
            <input className="input" type={verSenha ? "text" : "password"} placeholder="Sua senha" autoComplete="current-password" value={form.senha} onChange={mudar("senha")} aria-invalid={!!erros.senha} />
            <button type="button" className="btn-icone btn-icone-sm" onClick={() => setVerSenha(!verSenha)} aria-label={verSenha ? "Esconder senha" : "Mostrar senha"}>
              {verSenha ? <EyeOff /> : <Eye />}
            </button>
          </span>
        </Campo>

        <button type="submit" className="btn btn-primario btn-grande" disabled={enviando}>
          {enviando ? "Entrando..." : "Entrar"}
        </button>

        {/* O servidor gratuito do Render "dorme" e pode levar quase um minuto para responder na primeira vez */}
        {enviando && <p className="centro muted pequeno">Se o servidor estiver parado, o primeiro acesso pode levar até 1 minuto.</p>}

        <p className="centro muted pequeno">Ainda não tem conta? Peça seu cadastro na recepção da academia.</p>
      </form>
    </LayoutAuth>
  );
}
