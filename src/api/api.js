import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "/api";

const CHAVE_ACESSO = "forja.token";
const CHAVE_RENOVAR = "forja.refresh";

export const token = {
  get: () => localStorage.getItem(CHAVE_ACESSO),
  getRenovar: () => localStorage.getItem(CHAVE_RENOVAR),
  set: ({ access_token, refresh_token }) => {
    localStorage.setItem(CHAVE_ACESSO, access_token);
    localStorage.setItem(CHAVE_RENOVAR, refresh_token);
  },
  clear: () => {
    localStorage.removeItem(CHAVE_ACESSO);
    localStorage.removeItem(CHAVE_RENOVAR);
  },
};

function lerToken(jwt) {
  try {
    const base64 = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return {};
  }
}

export class ApiError extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.status = status;
  }
}

function mensagemDeErro(dados) {
  const detail = dados?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return `Dados inválidos: ${detail[0].msg}`;
  return "Algo deu errado. Tente novamente.";
}

const http = axios.create({ baseURL: API_URL });

http.interceptors.request.use((config) => {
  const acesso = token.get();
  if (acesso && !config.headers.Authorization) config.headers.Authorization = `Bearer ${acesso}`;
  return config;
});

http.interceptors.response.use(
  (resposta) => resposta,
  async (erro) => {
    const original = erro.config;

    if (erro.response?.status === 401 && token.get() && !original.jaRenovou) {
      original.jaRenovou = true;
      try {
        const { data } = await http.post("/refresh", null, {
          headers: { Authorization: `Bearer ${token.getRenovar()}` },
          jaRenovou: true,
        });
        token.set(data);
        original.headers.Authorization = `Bearer ${data.access_token}`;
        return http(original);
      } catch {
        token.clear();
        window.dispatchEvent(new Event("auth:expirou"));
      }
    }

    if (!erro.response) throw new ApiError("Não foi possível conectar ao servidor.", 0);
    throw new ApiError(mensagemDeErro(erro.response.data), erro.response.status);
  },
);

async function request(method, url, data) {
  const resposta = await http.request({ method, url, data });
  return resposta.data;
}


const MS_DIA = 24 * 60 * 60 * 1000;

function diasAte(iso) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${iso}T00:00:00`) - hoje) / MS_DIA);
}

const paraPlano = (p) => ({ id: p.id, nome: p.nome, preco: p.valor, descricao: p.descricao, dias: p.duracao });

const valorMensal = (plano) => (plano?.dias ? (plano.preco * 30) / plano.dias : 0);

function paraUsuario(dados, perfil) {
  return { id: dados.id, nome: dados.nome, email: dados.email, telefone: dados.telefone ?? "", sexo: dados.sexo, foto: dados.foto ?? null, perfil };
}

function paraAluno(usuario, matricula, planos) {
  const aluno = { ...paraUsuario(usuario, "aluno"), cpf: usuario.cpf ?? "", plano: null, status: "sem", matriculaId: null };
  if (!matricula) return aluno;

  const dias = diasAte(matricula.data_vencimento);
  let status = "ativo";
  if (matricula.status === "Cancelado") status = "cancelado";
  else if (dias < 0) status = "vencido";
  else if (dias <= 5) status = "vencendo";

  return {
    ...aluno,
    matriculaId: matricula.id,
    plano: planos.find((p) => p.id === matricula.id_plano) ?? null,
    inicio: matricula.data_inicio,
    vencimento: matricula.data_vencimento,
    diasRestantes: dias,
    status,
  };
}

async function carregarAcademia() {
  const [usuarios, matriculas, planosBrutos] = await Promise.all([
    request("GET", "/usuarios"),
    request("GET", "/matriculations"),
    request("GET", "/plans"),
  ]);
  const planos = planosBrutos.map(paraPlano);
  const alunos = usuarios.map((u) => paraAluno(u, matriculas.find((m) => m.id_usuario === u.id), planos));
  return { alunos, planos };
}

const normalizar = (t = "") => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const emDia = (a) => a.status === "ativo" || a.status === "vencendo";

const ROTA_PERFIL_INSTRUTOR = "/instrutor/%7Binstrutor.id%7D/editarperfil";
const ROTA_CANCELAR_MATRICULA = "/matriculation/%7Bmatricula.id_usuario%7D/Destativar";
const ROTA_EXCLUIR_INSTRUTOR = "/instrutor/%7Binstrutor.id%7D/deletar%20perfil";

function paraTreino({ treino, exercicios }) {
  return {
    ...treino,
    exercicios: exercicios.map((e) => ({
      id: e.treino_exercicio.id,
      exercicio: e.exercicio,
      series: [...e.series].sort((a, b) => a.numero - b.numero),
    })),
  };
}

const paraInstrutor = ({ senha: _senha, ...instrutor }) => instrutor;


export const authApi = {
  login: (email, senha, tipo) =>
    request("POST", tipo === "aluno" ? "/usuario/login" : "/instrutor/login", new URLSearchParams({ username: email, password: senha })),

  async eu() {
    const { tipo } = lerToken(token.get());
    if (tipo === "usuario") return paraUsuario(await request("PATCH", "/usuario/perfil", {}), "aluno");
    const instrutor = await request("PATCH", ROTA_PERFIL_INSTRUTOR, {});
    return paraUsuario(instrutor, instrutor.administrador ? "admin" : "professor");
  },

  async atualizarPerfil(perfil, { nome, email, telefone, foto }) {
    if (perfil === "aluno") return paraUsuario(await request("PATCH", "/usuario/perfil", { nome, email, telefone, foto }), "aluno");
    const instrutor = await request("PATCH", ROTA_PERFIL_INSTRUTOR, { nome, email, telefone });
    return paraUsuario(instrutor, perfil);
  },
};

export const alunosApi = {
  async listar({ busca = "", status = "", plano = "", ordem = "nome" } = {}) {
    const { alunos } = await carregarAcademia();
    const termo = normalizar(busca);

    const base = alunos
      .filter((a) => !termo || normalizar(`${a.nome} ${a.email} ${a.telefone}`).includes(termo))
      .filter((a) => !plano || a.plano?.id === Number(plano));

    const contagem = { todos: base.length };
    for (const s of ["ativo", "vencendo", "vencido", "cancelado", "sem"]) contagem[s] = base.filter((a) => a.status === s).length;

    const ordenar = {
      recentes: (a, b) => b.id - a.id,
      vencimento: (a, b) => (a.vencimento ?? "9999").localeCompare(b.vencimento ?? "9999"),
    }[ordem] ?? ((a, b) => a.nome.localeCompare(b.nome));

    return { itens: base.filter((a) => !status || a.status === status).sort(ordenar), contagem };
  },

  async buscar(id) {
    const { alunos, planos } = await carregarAcademia();
    const aluno = alunos.find((a) => a.id === Number(id));
    if (!aluno) throw new ApiError("Aluno não encontrado.", 404);
    return { ...aluno, planosDisponiveis: planos };
  },

  async criar({ planoId, ...dados }) {
    const usuario = await request("POST", "/usuario", dados);
    try {
      await request("POST", "/matriculation", { id_usuario: usuario.id, id_plano: planoId });
      return { id: usuario.id };
    } catch (erro) {
      return { id: usuario.id, erroMatricula: erro.message };
    }
  },

  excluir: (id) => request("DELETE", `/usuario/${id}/deletarperfil`),

  matricular: (id, planoId) => request("POST", "/matriculation", { id_usuario: Number(id), id_plano: planoId }),
  renovar: (matriculaId) => request("PATCH", `/matriculation/${matriculaId}`),
  cancelar: (matriculaId) => request("POST", `${ROTA_CANCELAR_MATRICULA}?id=${matriculaId}`),
};

export const planosApi = {
  listar: async () => (await request("GET", "/plans")).map(paraPlano),

  async resumo() {
    const { alunos, planos } = await carregarAcademia();
    return planos.map((p) => {
      const doPlano = alunos.filter((a) => a.plano?.id === p.id);
      const ativos = doPlano.filter(emDia).length;
      return { ...p, alunos: doPlano.length, ativos, receitaMensal: ativos * valorMensal(p) };
    });
  },

  criar: ({ nome, preco, descricao, dias }) => request("POST", "/plans", { nome, valor: preco, descricao, duracao: dias }),
  atualizar: (id, { nome, preco, descricao, dias }) => request("PATCH", `/plans/${id}`, { nome, valor: preco, descricao, duracao: String(dias) }),
  excluir: (id) => request("DELETE", `/plans/${id}`),
};

export const exerciciosApi = {
  listar: () => request("GET", "/exercicies"),
  criar: (dados) => request("POST", "/exercises", dados),
  atualizar: (id, dados) => request("PATCH", `/exercises/${id}`, dados),
  excluir: (id) => request("DELETE", `/exercises/${id}`),
};

export const treinosApi = {
  listar: async () => (await request("GET", "/training")).map(paraTreino),
  doAluno: async (idAluno) => (await request("GET", `/training/usuer/${idAluno}`)).map(paraTreino),

  criar: ({ idAluno, ...dados }) => request("POST", idAluno ? `/treino/personalizado/${idAluno}` : "/treino/completo", dados),

  atribuir: (idTreino, idAluno) => request("POST", `/treino/padrao/${idTreino}/atribuir/${idAluno}`),
  excluir: (id) => request("DELETE", `/training/${id}`),

  alterarPeso: (idSerie, peso) => request("PATCH", `/series/${idSerie}/peso?peso=${Math.round(peso)}`),
};

export const historicoApi = {
  listar: (idAluno) => request("GET", `/historico-treinos${idAluno ? `?id_usuario=${idAluno}` : ""}`),
  registrar: ({ idAluno, idTreino, data, observacoes }) =>
    request("POST", "/historico-treinos", { id_usuario: Number(idAluno), id_treino: Number(idTreino), data_realizacao: data, observacoes: observacoes || null }),
  excluir: (id) => request("DELETE", `/historico-treinos/${id}`),
};

export const avisosApi = {
  async listar(usuario) {
    const [comentarios, curtidas] = await Promise.all([request("GET", "/comment"), request("GET", "/like")]);
    const ehMinha = (c) => (usuario.perfil === "aluno" ? c.id_usuario === usuario.id : c.id_instrutor === usuario.id);
    return comentarios
      .map((aviso) => {
        const doAviso = curtidas.filter((c) => c.id_comentario === aviso.id);
        return { ...aviso, curtidas: doAviso.length, minhaCurtida: doAviso.find(ehMinha)?.id ?? null };
      })
      .sort((a, b) => b.id - a.id);
  },
  criar: (texto) => request("POST", "/comment", { texto }),
  excluir: (id) => request("DELETE", `/comment/${id}/excluircomentario`),
  curtir: (id) => request("POST", `/like?id_comentario=${id}`),
  descurtir: (idCurtida) => request("DELETE", `/like/${idCurtida}/excluircurtida`),
};

export const equipeApi = {
  listar: async () => (await request("GET", "/instructor")).map(paraInstrutor),
  criar: async (dados) => paraInstrutor(await request("POST", "/instrutor", dados)),
  excluir: (id) => request("DELETE", `${ROTA_EXCLUIR_INSTRUTOR}?id=${id}`),
};

export const painelApi = {
  async resumo(perfil) {
    const { alunos, planos } = await carregarAcademia();
    const conta = (status) => alunos.filter((a) => a.status === status).length;
    const pagantes = alunos.filter(emDia);

    return {
      total: alunos.length,
      ativos: conta("ativo"),
      vencendo: conta("vencendo"),
      vencidos: conta("vencido"),
      cancelados: conta("cancelado"),
      semMatricula: conta("sem"),
      receitaMensal: perfil === "admin" ? pagantes.reduce((s, a) => s + valorMensal(a.plano), 0) : null,
      atencao: alunos.filter((a) => a.status === "vencendo" || a.status === "vencido").sort((a, b) => a.diasRestantes - b.diasRestantes).slice(0, 6),
      porPlano: planos.map((p) => ({ id: p.id, nome: p.nome, total: pagantes.filter((a) => a.plano?.id === p.id).length })),
      recentes: [...alunos].sort((a, b) => b.id - a.id).slice(0, 5),
    };
  },

  async aluno(usuario) {
    const [matricula, planos] = await Promise.all([
      request("GET", `/matriculation/${usuario.id}`).catch((erro) => {
        if (erro.status === 400) return null;
        throw erro;
      }),
      request("GET", "/plans"),
    ]);
    return paraAluno(usuario, matricula, planos.map(paraPlano));
  },
};
