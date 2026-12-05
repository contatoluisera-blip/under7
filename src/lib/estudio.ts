"use client";

import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc, where, writeBatch,
} from "firebase/firestore";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, db } from "./firebase";
import {
  CONFIG_ESTUDIO_PADRAO, POLITICA_VERSAO, dataDe, normalizarConfig, somarDias,
  type Agendamento, type ConfigEstudio, type Finalidade, type NovoAgendamento, type Ocupado, type StatusAgendamento,
} from "./estudio-base";

export * from "./estudio-base";

/**
 * Firestore:
 * - agendamentos/{id}      pré-agendamentos (público só cria; equipe lê, muda e apaga)
 * - estudio-ocupado/{id}   { data, inicio, fim } sem dado pessoal (leitura pública; equipe grava)
 * - config/estudio         preço, horários e textos (leitura pública; equipe grava)
 */
const COL = "agendamentos";
const OCUPADO = "estudio-ocupado";
const CONFIG = ["config", "estudio"] as const;

type Parar = () => void;

export interface EstudioApi {
  demo: boolean;
  enviar(a: NovoAgendamento): Promise<void>;
  observarConfig(cb: (c: ConfigEstudio) => void): Parar;
  observarOcupados(cb: (l: Ocupado[]) => void): Parar;
  // equipe
  observarAgendamentos(cb: (l: Agendamento[]) => void, erro?: (e: Error) => void): Parar;
  definirStatus(a: Agendamento, status: StatusAgendamento): Promise<void>;
  apagar(id: string): Promise<void>;
  apagarVarios(ids: string[]): Promise<void>;
  salvarConfig(c: ConfigEstudio): Promise<void>;
  bloquear(o: Omit<Ocupado, "id">): Promise<void>;
  desbloquear(id: string): Promise<void>;
  entrar(email: string, senha: string): Promise<void>;
  sair(): Promise<void>;
  aoMudarLogin(cb: (email: string | null) => void): Parar;
}

const ms = (v: unknown) => (v as { toMillis?: () => number } | null)?.toMillis?.() ?? Date.now();
const FINS: Finalidade[] = ["ensaio", "video", "portfolio"];
const STATUS: StatusAgendamento[] = ["novo", "contatado", "confirmado", "perdido"];

function lerAgendamento(id: string, x: Record<string, unknown>): Agendamento {
  return {
    id,
    finalidade: FINS.includes(x.finalidade as Finalidade) ? (x.finalidade as Finalidade) : "ensaio",
    data: String(x.data ?? ""),
    inicio: Number(x.inicio) || 0,
    duracao: Number(x.duracao) || 1,
    pessoas: Number(x.pessoas) || 1,
    estimativa: Number(x.estimativa) || 0,
    nome: String(x.nome ?? ""),
    whatsapp: String(x.whatsapp ?? ""),
    email: x.email ? String(x.email) : undefined,
    aluno: x.aluno === true,
    observacao: x.observacao ? String(x.observacao) : undefined,
    consentimento: x.consentimento === true,
    marketing: x.marketing === true,
    politicaVersao: String(x.politicaVersao ?? ""),
    consentimentoEm: ms(x.consentimentoEm),
    status: STATUS.includes(x.status as StatusAgendamento) ? (x.status as StatusAgendamento) : "novo",
    criadoEm: ms(x.criadoEm),
  };
}

const lerOcupado = (id: string, x: Record<string, unknown>): Ocupado => ({ id, data: String(x.data ?? ""), inicio: Number(x.inicio) || 0, fim: Number(x.fim) || 0 });

/** Executa sem derrubar a página se o Firebase não estiver configurado. */
function seguro(f: () => Parar, falha: (e: Error) => void): Parar {
  try { return f(); } catch (e) { falha(e as Error); return () => {}; }
}

/* ---------------- Firebase ---------------- */
function criarFirebase(): EstudioApi {
  const cfgRef = () => doc(db(), ...CONFIG);
  return {
    demo: false,
    async enviar(a) {
      const dados: Record<string, unknown> = {
        finalidade: a.finalidade, data: a.data, inicio: a.inicio, duracao: a.duracao, pessoas: a.pessoas, estimativa: a.estimativa,
        nome: a.nome, whatsapp: a.whatsapp, aluno: a.aluno,
        consentimento: true, marketing: a.marketing, politicaVersao: POLITICA_VERSAO, consentimentoEm: serverTimestamp(),
        status: "novo", criadoEm: serverTimestamp(),
      };
      if (a.email) dados.email = a.email;
      if (a.observacao) dados.observacao = a.observacao;
      await addDoc(collection(db(), COL), dados);
    },
    observarConfig: (cb) => seguro(
      () => onSnapshot(cfgRef(), (s) => cb(normalizarConfig(s.exists() ? (s.data() as Partial<ConfigEstudio>) : null)), () => cb({ ...CONFIG_ESTUDIO_PADRAO })),
      () => cb({ ...CONFIG_ESTUDIO_PADRAO }),
    ),
    observarOcupados: (cb) => seguro(
      () => onSnapshot(query(collection(db(), OCUPADO), where("data", ">=", somarDias(dataDe(Date.now()), -1))),
        (s) => cb(s.docs.map((d) => lerOcupado(d.id, d.data()))), () => cb([])),
      () => cb([]),
    ),
    observarAgendamentos: (cb, erro) => seguro(
      () => onSnapshot(query(collection(db(), COL), orderBy("criadoEm", "desc")), (s) => cb(s.docs.map((d) => lerAgendamento(d.id, d.data()))), erro),
      (e) => erro?.(e),
    ),
    async definirStatus(a, status) {
      // Confirmar ocupa o horário na agenda pública; sair de "confirmado" libera.
      const b = writeBatch(db());
      b.update(doc(db(), COL, a.id), { status });
      const oc = doc(db(), OCUPADO, a.id);
      if (status === "confirmado") b.set(oc, { data: a.data, inicio: a.inicio, fim: a.inicio + a.duracao });
      else if (a.status === "confirmado") b.delete(oc);
      await b.commit();
    },
    async apagar(id) {
      const b = writeBatch(db());
      b.delete(doc(db(), COL, id));
      b.delete(doc(db(), OCUPADO, id));
      await b.commit();
    },
    async apagarVarios(ids) {
      for (let i = 0; i < ids.length; i += 200) {
        const b = writeBatch(db());
        ids.slice(i, i + 200).forEach((id) => { b.delete(doc(db(), COL, id)); b.delete(doc(db(), OCUPADO, id)); });
        await b.commit();
      }
    },
    salvarConfig: (c) => setDoc(cfgRef(), normalizarConfig(c)),
    async bloquear(o) { await setDoc(doc(db(), OCUPADO, "bloq-" + Date.now().toString(36)), { data: o.data, inicio: o.inicio, fim: o.fim }); },
    desbloquear: (id) => deleteDoc(doc(db(), OCUPADO, id)),
    entrar: async (email, senha) => { await signInWithEmailAndPassword(auth(), email, senha); },
    sair: () => signOut(auth()),
    aoMudarLogin: (cb) => seguro(() => onAuthStateChanged(auth(), (u) => cb(u?.email ?? null)), () => cb(null)),
  };
}

/* ---------------- Demo (?demo na URL): dados de exemplo só na memória, nada vai ao Firebase ---------------- */
function criarDemo(): EstudioApi {
  const hoje = dataDe(Date.now());
  const d = (n: number) => somarDias(hoje, n);
  const agora = Date.now();
  const exemplo = (k: number, p: Partial<Agendamento>): Agendamento => ({
    id: "demo" + k, finalidade: "ensaio", data: d(3), inicio: 10, duracao: 2, pessoas: 1, estimativa: 300,
    nome: "Fulana", whatsapp: "61999990000", aluno: false, consentimento: true, marketing: false,
    politicaVersao: POLITICA_VERSAO, consentimentoEm: agora - k * 3600e3, status: "novo", criadoEm: agora - k * 3600e3, ...p,
  });
  let lista: Agendamento[] = [
    exemplo(1, { nome: "Marina Alves", finalidade: "portfolio", data: d(4), inicio: 14, duracao: 3, pessoas: 2, estimativa: 450, aluno: true, observacao: "Sou aluna da turma de jazz funk, quero fazer as fotos de formatura com minha mãe.", marketing: true, criadoEm: agora - 25 * 60e3 }),
    exemplo(2, { nome: "Pedro Henrique Costa", finalidade: "video", data: d(6), inicio: 18, duracao: 2, pessoas: 4, estimativa: 300, email: "pedro@exemplo.com", criadoEm: agora - 3 * 3600e3 }),
    exemplo(3, { nome: "Júlia Rocha", finalidade: "ensaio", data: d(2), inicio: 10, duracao: 1, pessoas: 1, estimativa: 150, status: "contatado", criadoEm: agora - 26 * 3600e3 }),
    exemplo(4, { nome: "Família Nogueira", finalidade: "ensaio", data: d(5), inicio: 9, duracao: 2, pessoas: 5, estimativa: 300, status: "confirmado", aluno: true, criadoEm: agora - 50 * 3600e3 }),
    exemplo(5, { nome: "Lucas Prado", finalidade: "video", data: d(-10), inicio: 15, duracao: 2, pessoas: 3, estimativa: 300, status: "perdido", criadoEm: agora - 200 * 86400e3 }),
  ];
  let ocupados: Ocupado[] = [
    { id: "demo4", data: d(5), inicio: 9, fim: 11 },
    { id: "bloq-aula", data: d(3), inicio: 18, fim: 21 },
    { id: "bloq-x", data: d(4), inicio: 9, fim: 12 },
  ];
  let cfg: ConfigEstudio = { ...CONFIG_ESTUDIO_PADRAO, precoHora: 150 };
  let email: string | null = null;
  let n = 10;
  const ouv = new Set<() => void>();
  const avisar = () => ouv.forEach((f) => f());
  const ouvir = (f: () => void) => { ouv.add(f); f(); return () => { ouv.delete(f); }; };
  const loginOuv = new Set<(e: string | null) => void>();

  return {
    demo: true,
    async enviar(a) {
      await new Promise((r) => setTimeout(r, 600));
      lista = [{ ...a, id: "demo" + n++, politicaVersao: POLITICA_VERSAO, consentimentoEm: Date.now(), status: "novo", criadoEm: Date.now() }, ...lista];
      avisar();
    },
    observarConfig: (cb) => ouvir(() => cb(cfg)),
    observarOcupados: (cb) => ouvir(() => cb(ocupados)),
    observarAgendamentos: (cb) => ouvir(() => cb([...lista].sort((a, b) => b.criadoEm - a.criadoEm))),
    async definirStatus(a, status) {
      lista = lista.map((x) => (x.id === a.id ? { ...x, status } : x));
      ocupados = ocupados.filter((o) => o.id !== a.id);
      if (status === "confirmado") ocupados = [...ocupados, { id: a.id, data: a.data, inicio: a.inicio, fim: a.inicio + a.duracao }];
      avisar();
    },
    async apagar(id) { lista = lista.filter((x) => x.id !== id); ocupados = ocupados.filter((o) => o.id !== id); avisar(); },
    async apagarVarios(ids) { lista = lista.filter((x) => !ids.includes(x.id)); ocupados = ocupados.filter((o) => !ids.includes(o.id)); avisar(); },
    async salvarConfig(c) { cfg = normalizarConfig(c); avisar(); },
    async bloquear(o) { ocupados = [...ocupados, { ...o, id: "bloq-" + n++ }]; avisar(); },
    async desbloquear(id) { ocupados = ocupados.filter((o) => o.id !== id); avisar(); },
    async entrar(e) { email = e || "demo"; loginOuv.forEach((f) => f(email)); },
    async sair() { email = null; loginOuv.forEach((f) => f(null)); },
    aoMudarLogin(cb) { loginOuv.add(cb); cb(email); return () => { loginOuv.delete(cb); }; },
  };
}

let instancia: EstudioApi | undefined;

export function estudio(): EstudioApi {
  if (instancia) return instancia;
  instancia = new URLSearchParams(window.location.search).has("demo") ? criarDemo() : criarFirebase();
  return instancia;
}
