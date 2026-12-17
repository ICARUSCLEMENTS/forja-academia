import axios from "axios";

/*
 * Cliente da API Forja (backend FastAPI no Render), feito com axios.
 * Todas as telas falam com o backend só por aqui. Este arquivo também traduz
 * os dados do backend (usuario, matricula, plano) para o formato das telas.
 *
 * Em desenvolvimento as chamadas vão para /api e o Vite repassa para o backend
 * (ver vite.config.js), porque o backend ainda não libera CORS.
 */
const API_URL = import.meta.env.VITE_API_URL ?? "/api";

const CHAVE_ACESSO = "forja.token";
const CHAVE_RENOVAR = "forja.refresh";

/** Tokens guardados após o login: o de acesso e o que renova a sessão. */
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

/** Lê o conteúdo do token (JWT): { sub: id, tipo: "usuario" | "instrutor" }. */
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

/** O FastAPI devolve { detail: "texto" } ou, em erro de validação, { detail: [{ msg }] }. */
function mensagemDeErro(dados) {
  const detail = dados?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return `Dados inválidos: ${detail[0].msg}`;
  return "Algo deu errado. Tente novamente.";
}

/** Instância do axios: todas as chamadas saem daqui, já com o endereço da API. */
const http = axios.create({ baseURL: API_URL });

// Antes de cada requisição: coloca o token de acesso, se a chamada não trouxer outro
http.interceptors.request.use((config) => {
  const acesso = token.get();
  if (acesso && !config.headers.Authorization) config.headers.Authorization = `Bearer ${acesso}`;
  return config;
});

// Depois de cada resposta com erro: tenta renovar a sessão uma vez e traduz o erro
http.interceptors.response.use(
  (resposta) => resposta,
  async (erro) => {
    const original = erro.config;

    // Token de acesso vencido: troca o token de renovação por um par novo e repete a chamada
    if (erro.response?.status === 401 && token.get() && !original.jaRenovou) {
      original.jaRenovou = true;
      try {
        const { data } = await http.post("/refresh", null, {
          headers: { Authorization: `Bearer ${token.getRenovar()}` },
          jaRenovou: true, // se a renovação der 401, não tenta renovar de novo
        });
        token.set(data);
        original.headers.Authorization = `Bearer ${data.access_token}`;
        return http(original);
      } catch {
        token.clear();
        window.dispatchEvent(new Event("auth:expirou")); // o AuthContext volta para o login
      }
    }

    if (!erro.response) throw new ApiError("Não foi possível conectar ao servidor.", 0);
    throw new ApiError(mensagemDeErro(erro.response.data), erro.response.status);
  },
);

/** Faz a chamada e devolve só os dados da resposta. Objetos vão como JSON; URLSearchParams, como formulário. */
async function request(method, url, data) {
  const resposta = await http.request({ method, url, data });
  return resposta.data;
}

// ───────── tradução dos dados do backend ─────────

const MS_DIA = 24 * 60 * 60 * 1000;

/** Dias de hoje até a data (AAAA-MM-DD); negativo se já passou. */
function diasAte(iso) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${iso}T00:00:00`) - hoje) / MS_DIA);
}

const paraPlano = (p) => ({ id: p.id, nome: p.nome, preco: p.valor, descricao: p.descricao, dias: p.duracao });

/** Valor do plano por mês (a duração vem em dias). */
const valorMensal = (plano) => (plano?.dias ? (plano.preco * 30) / plano.dias : 0);

/** Pessoa logada no formato das telas (a senha que o backend devolve é descartada). */
function paraUsuario(dados, perfil) {
  return { id: dados.id, nome: dados.nome, email: dados.email, telefone: dados.telefone ?? "", sexo: dados.sexo, foto: dados.foto ?? null, perfil };
}

/**
 * Junta o aluno com a matrícula e o plano dela.
 * A situação é calculada pelo vencimento, com a mesma regra do backend (5 dias = vencendo).
 */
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

/** Busca alunos, matrículas e planos de uma vez e junta tudo (só a equipe pode). */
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

// Algumas rotas do backend têm chaves no próprio caminho (ex.: "{instrutor.id}"); aqui vão codificadas
const ROTA_PERFIL_INSTRUTOR = "/instrutor/%7Binstrutor.id%7D/editarperfil";
const ROTA_CANCELAR_MATRICULA = "/matriculation/%7Bmatricula.id_usuario%7D/Destativar";

// ───────── rotas usadas pelas telas ─────────

export const authApi = {
  /** tipo: "aluno" ou "equipe" — o backend tem um login para cada. */
  login: (email, senha, tipo) =>
    request("POST", tipo === "aluno" ? "/usuario/login" : "/instrutor/login", new URLSearchParams({ username: email, password: senha })),

  /**
   * Quem está logado. O backend não tem uma rota "eu"; a edição de perfil sem
   * nenhuma alteração devolve os dados da própria pessoa, então usamos ela.
   */
  async eu() {
    const { tipo } = lerToken(token.get());
    if (tipo === "usuario") return paraUsuario(await request("PATCH", "/usuario/perfil", {}), "aluno");
    const instrutor = await request("PATCH", ROTA_PERFIL_INSTRUTOR, {});
    return paraUsuario(instrutor, instrutor.administrador ? "admin" : "professor");
  },

  /** Aluno: nome, e-mail, telefone e foto. Equipe: nome, e-mail e telefone. */
  async atualizarPerfil(perfil, { nome, email, telefone, foto }) {
    if (perfil === "aluno") return paraUsuario(await request("PATCH", "/usuario/perfil", { nome, email, telefone, foto }), "aluno");
    const instrutor = await request("PATCH", ROTA_PERFIL_INSTRUTOR, { nome, email, telefone });
    return paraUsuario(instrutor, perfil);
  },
};

export const alunosApi = {
  /** Lista com busca, filtros e ordem feitos aqui no navegador. → { itens, contagem } */
  async listar({ busca = "", status = "", plano = "", ordem = "nome" } = {}) {
    const { alunos } = await carregarAcademia();
    const termo = normalizar(busca);

    // Busca e plano primeiro; as contagens por situação mostram quantos sobram em cada aba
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

  /**
   * Cria o aluno e, em seguida, a matrícula no plano escolhido.
   * Se só a matrícula falhar, o aluno já existe: devolve o erro em `erroMatricula`.
   */
  async criar({ planoId, ...dados }) {
    const usuario = await request("POST", "/usuario", dados);
    try {
      await request("POST", "/matriculation", { id_usuario: usuario.id, id_plano: planoId });
      return { id: usuario.id };
    } catch (erro) {
      return { id: usuario.id, erroMatricula: erro.message };
    }
  },

  /** Só administradores (o backend recusa os demais). Apaga a matrícula junto. */
  excluir: (id) => request("DELETE", `/usuario/${id}/deletarperfil`),

  matricular: (id, planoId) => request("POST", "/matriculation", { id_usuario: Number(id), id_plano: planoId }),
  renovar: (matriculaId) => request("PATCH", `/matriculation/${matriculaId}`),
  cancelar: (matriculaId) => request("POST", `${ROTA_CANCELAR_MATRICULA}?id=${matriculaId}`),
};

export const planosApi = {
  listar: async () => (await request("GET", "/plans")).map(paraPlano),

  /** Planos com quantos alunos têm e quanto rendem por mês. */
  async resumo() {
    const { alunos, planos } = await carregarAcademia();
    return planos.map((p) => {
      const doPlano = alunos.filter((a) => a.plano?.id === p.id);
      const ativos = doPlano.filter(emDia).length;
      return { ...p, alunos: doPlano.length, ativos, receitaMensal: ativos * valorMensal(p) };
    });
  },
};

export const painelApi = {
  /** Totais da academia (equipe). A receita só aparece para o administrador. */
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

  /** Matrícula do aluno logado. Sem matrícula, o backend responde 400 e o aluno fica "sem". */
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
