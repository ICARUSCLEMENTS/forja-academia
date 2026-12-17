/** Funções de formatação usadas pelas telas. */

export const STATUS = {
  ativo: { rotulo: "Ativo", cor: "sucesso" },
  vencendo: { rotulo: "Vencendo", cor: "aviso" },
  vencido: { rotulo: "Vencido", cor: "perigo" },
  cancelado: { rotulo: "Cancelado", cor: "neutro" },
  sem: { rotulo: "Sem matrícula", cor: "neutro" },
};

export const PERFIS = {
  admin: "Administrador",
  professor: "Professor",
  aluno: "Aluno",
};

export const SEXOS = ["Feminino", "Masculino", "Outro"];

export const moeda = (valor) => Number(valor ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function data(iso) {
  if (!iso) return "—";
  return new Date(`${iso}T00:00:00`).toLocaleDateString("pt-BR");
}

/** Duração do plano (vem em dias do backend): 30 → "1 mês", 90 → "3 meses", 15 → "15 dias". */
export function duracao(dias) {
  if (dias % 30 === 0) return dias === 30 ? "1 mês" : `${dias / 30} meses`;
  return dias === 1 ? "1 dia" : `${dias} dias`;
}

export const iniciais = (nome = "") =>
  nome
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export const primeiroNome = (nome = "") => nome.split(" ")[0];

/** (84) 99999-9999 enquanto digita. */
export function mascaraTelefone(valor) {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** 000.000.000-00 enquanto digita. */
export function mascaraCpf(valor) {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  return d.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function prazo(dias) {
  if (dias < 0) return `venceu há ${-dias} ${dias === -1 ? "dia" : "dias"}`;
  if (dias === 0) return "vence hoje";
  return `vence em ${dias} ${dias === 1 ? "dia" : "dias"}`;
}
