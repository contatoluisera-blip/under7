/**
 * Estúdio Under7: tipos, configuração padrão e funções puras (sem Firebase).
 * Pode ser importado por páginas de servidor (ex.: /privacidade) e de cliente.
 */

/** Versão da Política de Privacidade. Troque sempre que o texto de /privacidade mudar: vai junto em cada pré-agendamento. */
export const POLITICA_VERSAO = "1.0-2026-12-04";
export const POLITICA_DATA = "4 de dezembro de 2026";

/** Prazo de guarda dos pré-agendamentos que não viraram contrato. */
export const RETENCAO_MESES = 6;

export type Finalidade = "ensaio" | "video" | "portfolio";
export type StatusAgendamento = "novo" | "contatado" | "confirmado" | "perdido";
export type Dia = "dom" | "seg" | "ter" | "qua" | "qui" | "sex" | "sab";

export const DIAS: Dia[] = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];
export const NOME_DIA: Record<Dia, string> = { dom: "Domingo", seg: "Segunda", ter: "Terça", qua: "Quarta", qui: "Quinta", sex: "Sexta", sab: "Sábado" };
export const SIGLA_DIA: Record<Dia, string> = { dom: "dom", seg: "seg", ter: "ter", qua: "qua", qui: "qui", sex: "sex", sab: "sáb" };

export const FINALIDADES: { id: Finalidade; nome: string; sub: string }[] = [
  { id: "ensaio", nome: "Ensaio fotográfico", sub: "Fotos individuais, em dupla, em grupo ou de família." },
  { id: "video", nome: "Vídeo e conteúdo para redes", sub: "Reels, TikTok, clipes de dança e gravações." },
  { id: "portfolio", nome: "Portfólio de aluno", sub: "Pacote no estilo formatura, para guardar a trajetória." },
];
export const NOME_FINALIDADE: Record<Finalidade, string> = { ensaio: "Ensaio fotográfico", video: "Vídeo / conteúdo para redes", portfolio: "Portfólio de aluno" };

export interface Expediente { aberto: boolean; abre: number; fecha: number } // horas cheias, 0–24

export interface ConfigEstudio {
  precoHora: number;              // R$ por hora; 0 = "sob consulta"
  funcionamento: Record<Dia, Expediente>;
  duracaoMin: number;             // horas
  duracaoMax: number;             // horas
  antecedenciaHoras: number;      // antecedência mínima para pedir um horário
  diasAFrente: number;            // até quantos dias à frente a agenda mostra
  maxPessoas: number;
  textoWhatsApp: string;          // modelo da mensagem da equipe, com {nome}, {finalidade}, {data}, {horario}, {duracao}, {pessoas}, {valor}
}

export const TEXTO_WHATSAPP_PADRAO =
  "Oi, {nome}! Aqui é da Under7 Escola de Artes. Recebemos seu pré-agendamento do estúdio para {finalidade} em {data}, {horario} ({duracao}), para {pessoas}. A estimativa ficou em {valor}. Podemos confirmar esse horário com você?";

export const CONFIG_ESTUDIO_PADRAO: ConfigEstudio = {
  precoHora: 0,
  funcionamento: {
    dom: { aberto: false, abre: 9, fecha: 13 },
    seg: { aberto: true, abre: 9, fecha: 21 },
    ter: { aberto: true, abre: 9, fecha: 21 },
    qua: { aberto: true, abre: 9, fecha: 21 },
    qui: { aberto: true, abre: 9, fecha: 21 },
    sex: { aberto: true, abre: 9, fecha: 21 },
    sab: { aberto: true, abre: 9, fecha: 14 },
  },
  duracaoMin: 1,
  duracaoMax: 4,
  antecedenciaHoras: 24,
  diasAFrente: 45,
  maxPessoas: 10,
  textoWhatsApp: TEXTO_WHATSAPP_PADRAO,
};

/** Junta o que veio do Firestore com o padrão, sem confiar em tipos. */
export function normalizarConfig(x: Partial<ConfigEstudio> | undefined | null): ConfigEstudio {
  const p = CONFIG_ESTUDIO_PADRAO;
  const n = (v: unknown, d: number, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d);
  const f = (x?.funcionamento ?? {}) as Partial<Record<Dia, Partial<Expediente>>>;
  const funcionamento = Object.fromEntries(DIAS.map((d) => {
    const e = f[d] ?? {}, b = p.funcionamento[d];
    const abre = Math.round(n(e.abre, b.abre, 0, 23)), fecha = Math.round(n(e.fecha, b.fecha, 1, 24));
    return [d, { aberto: typeof e.aberto === "boolean" ? e.aberto : b.aberto, abre, fecha: Math.max(fecha, abre + 1) }];
  })) as Record<Dia, Expediente>;
  const duracaoMin = Math.round(n(x?.duracaoMin, p.duracaoMin, 1, 12));
  return {
    precoHora: n(x?.precoHora, p.precoHora, 0, 100000),
    funcionamento,
    duracaoMin,
    duracaoMax: Math.max(duracaoMin, Math.round(n(x?.duracaoMax, p.duracaoMax, 1, 12))),
    antecedenciaHoras: Math.round(n(x?.antecedenciaHoras, p.antecedenciaHoras, 0, 720)),
    diasAFrente: Math.round(n(x?.diasAFrente, p.diasAFrente, 1, 180)),
    maxPessoas: Math.round(n(x?.maxPessoas, p.maxPessoas, 1, 30)),
    textoWhatsApp: typeof x?.textoWhatsApp === "string" && x.textoWhatsApp.trim() ? x.textoWhatsApp.slice(0, 600) : p.textoWhatsApp,
  };
}

/** O que o visitante envia. Só estes campos existem (minimização de dados, LGPD art. 6º III). */
export interface NovoAgendamento {
  finalidade: Finalidade;
  data: string;        // AAAA-MM-DD (horário de Brasília)
  inicio: number;      // hora cheia
  duracao: number;     // horas
  pessoas: number;
  estimativa: number;  // R$, só informativo
  nome: string;
  whatsapp: string;    // só dígitos, DDD + número (10 ou 11)
  email?: string;
  aluno: boolean;
  observacao?: string;
  consentimento: true;
  marketing: boolean;
}

export interface Agendamento extends Omit<NovoAgendamento, "consentimento"> {
  id: string;
  consentimento: boolean;
  politicaVersao: string;
  consentimentoEm: number;
  status: StatusAgendamento;
  criadoEm: number;
}

/** Horário ocupado: só data e horas, nenhum dado pessoal. O id é o do agendamento confirmado ou "bloq-…" para bloqueios manuais. */
export interface Ocupado { id: string; data: string; inicio: number; fim: number }

/* ---------------- datas (sempre no horário de Brasília, UTC−3, sem horário de verão) ---------------- */

const FUSO = -3;

/** Instante (ms) de uma data/hora de Brasília. */
export const instante = (data: string, hora: number) => {
  const [a, m, d] = data.split("-").map(Number);
  return Date.UTC(a, m - 1, d, hora - FUSO);
};

/** Data AAAA-MM-DD em Brasília para um instante. */
export const dataDe = (ms: number) => new Date(ms + FUSO * 3600e3).toISOString().slice(0, 10);

export const diaDaSemana = (data: string): Dia => DIAS[new Date(instante(data, 12)).getUTCDay()];

export const somarDias = (data: string, n: number) => dataDe(instante(data, 12) + n * 86400e3);

export function dataExtenso(data: string, curta = false) {
  const d = new Date(instante(data, 12));
  return d.toLocaleDateString("pt-BR", curta
    ? { timeZone: "UTC", weekday: "short", day: "2-digit", month: "2-digit" }
    : { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
}

export const hora = (h: number) => `${String(h).padStart(2, "0")}h`;
export const faixa = (inicio: number, duracao: number) => `das ${hora(inicio)} às ${hora(inicio + duracao)}`;
export const horas = (n: number) => `${n} ${n === 1 ? "hora" : "horas"}`;
export const pessoasTxt = (n: number) => `${n} ${n === 1 ? "pessoa" : "pessoas"}`;

export const reais = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: v % 1 ? 2 : 0 });
export const estimar = (cfg: ConfigEstudio, duracao: number) => Math.round(cfg.precoHora * duracao * 100) / 100;
export const valorTxt = (v: number) => (v > 0 ? reais(v) : "valor sob consulta");

/* ---------------- disponibilidade ---------------- */

export type EstadoHora = "livre" | "ocupado" | "indisponivel";

/** Estado de cada horário de início possível num dia, para uma duração. */
export function horariosDoDia(cfg: ConfigEstudio, data: string, duracao: number, ocupados: Ocupado[], agora = Date.now()) {
  const e = cfg.funcionamento[diaDaSemana(data)];
  if (!e.aberto) return [];
  const doDia = ocupados.filter((o) => o.data === data);
  const limite = agora + cfg.antecedenciaHoras * 3600e3;
  const lista: { inicio: number; estado: EstadoHora }[] = [];
  for (let h = e.abre; h + duracao <= e.fecha; h++) {
    const choca = doDia.some((o) => h < o.fim && h + duracao > o.inicio);
    const cedo = instante(data, h) < limite;
    lista.push({ inicio: h, estado: choca ? "ocupado" : cedo ? "indisponivel" : "livre" });
  }
  return lista;
}

/** Dias que a agenda mostra (a partir do primeiro dia fora do prazo de antecedência), com quantos horários livres cada um tem. */
export function diasDaAgenda(cfg: ConfigEstudio, duracao: number, ocupados: Ocupado[], agora = Date.now()) {
  const primeiro = dataDe(agora + cfg.antecedenciaHoras * 3600e3);
  return Array.from({ length: cfg.diasAFrente }, (_, i) => {
    const data = somarDias(primeiro, i);
    const hs = horariosDoDia(cfg, data, duracao, ocupados, agora);
    return { data, aberto: cfg.funcionamento[diaDaSemana(data)].aberto, livres: hs.filter((h) => h.estado === "livre").length };
  });
}

/* ---------------- WhatsApp ---------------- */

/** Aceita "(61) 99999-9999", "+55 61 99999 9999" etc. Devolve só dígitos (DDD + número) ou "" se inválido. */
export function normalizarWhatsApp(v: string) {
  let d = v.replace(/\D/g, "");
  if (d.length >= 12 && d.startsWith("55")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1); // 0 da operadora/DDD
  if (!/^[1-9][1-9]\d{8,9}$/.test(d)) return "";
  if (d.length === 11 && d[2] !== "9") return "";            // celular tem 9 na frente
  if (d.length === 10 && !/[2-8]/.test(d[2])) return "";     // fixo começa com 2–8
  return d;
}

/** Máscara enquanto digita: (61) 99999-9999 */
export function mascararWhatsApp(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const whatsappLegivel = (d: string) => mascararWhatsApp(d);

export function mensagemWhatsApp(cfg: ConfigEstudio, a: Agendamento) {
  const trocas: Record<string, string> = {
    nome: a.nome.split(" ")[0],
    finalidade: NOME_FINALIDADE[a.finalidade].toLowerCase(),
    data: dataExtenso(a.data),
    horario: faixa(a.inicio, a.duracao),
    duracao: horas(a.duracao),
    pessoas: pessoasTxt(a.pessoas),
    valor: valorTxt(a.estimativa),
  };
  return cfg.textoWhatsApp.replace(/\{(\w+)\}/g, (m, k: string) => trocas[k] ?? m);
}

export const linkWhatsApp = (cfg: ConfigEstudio, a: Agendamento) =>
  `https://wa.me/55${a.whatsapp}?text=${encodeURIComponent(mensagemWhatsApp(cfg, a))}`;

export const emailValido = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
