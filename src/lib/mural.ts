"use client";

import {
  addDoc, collection, deleteDoc, deleteField, doc, getDoc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where,
} from "firebase/firestore";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, db } from "./firebase";

/** Separa as fotos de cada espetáculo dentro do mesmo projeto Firebase. */
export const EVENTO = "under-premium-2026";

export type Status = "pendente" | "aprovado" | "recusado";
export type Modo = "aovivo" | "final" | "pausa" | "fotos" | "musica";

export interface Foto {
  id: string;
  foto: string;       // data:image/jpeg;base64,…
  autor: string;      // quem enviou
  para: string;       // quem ou qual coreografia veio assistir
  mensagem?: string;  // recado opcional
  sessao?: string;    // id da sessão do espetáculo (no Firestore fica no campo "turma", já aceito pelas regras)
  status: Status;
  criadoEm: number;
}

/** Cada apresentação do dia: fotos, mosaico e link das fotos oficiais são separados por sessão. */
export interface Sessao {
  id: string;
  nome: string;
  linkFotos?: string; // onde a equipe de fotografia publica as fotos oficiais dessa sessão
}

export interface ConfigTelao {
  modo: Modo;
  comando?: number;
  autoAprovar: boolean;
  titulo: string;
  chamada: string;
  dedicatoria: string;
  assinatura: string;
  fotosPorTela: number;   // limite de fotos em cada tela da colagem final
  sessoes: Sessao[];
  sessaoAtiva: string;    // sessão que recebe as selfies e aparece no telão
  chamadaFotos: string;   // texto da tela de divulgação das fotos oficiais
}

export const CONFIG_PADRAO: ConfigTelao = {
  modo: "aovivo",
  autoAprovar: false,
  titulo: "Under Premium",
  chamada: "Tire uma selfie e conte quem você veio assistir",
  dedicatoria: "Para cada dançarino que transformou ensaio em palco, e para cada família que veio aplaudir: esta noite é de vocês.",
  assinatura: "Under7 Escola de Artes",
  fotosPorTela: 40,
  sessoes: [],
  sessaoAtiva: "",
  chamadaFotos: "A equipe Under7 registrou cada momento do palco. Aponte a câmera e encontre as fotos oficiais da sua sessão.",
};

/** Fotos que pertencem à sessão (sem sessões criadas, vale tudo, como antes). */
export function daSessao(fotos: Foto[], cfg: ConfigTelao, sessao = cfg.sessaoAtiva) {
  if (!cfg.sessoes?.length || !sessao) return fotos;
  return fotos.filter((f) => f.sessao === sessao);
}

/** Sessão conhecida da foto, ou "" se ela não tem sessão (ou a sessão foi removida). */
export function sessaoDa(f: Foto, cfg: ConfigTelao) {
  return cfg.sessoes?.some((s) => s.id === f.sessao) ? f.sessao! : "";
}

export function novoIdSessao(nome: string) {
  const base = nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "sessao";
  return `${base}-${Date.now().toString(36).slice(-4)}`;
}

export type NovaFoto = Pick<Foto, "foto" | "autor" | "para" | "mensagem">;
type Parar = () => void;

export interface MuralApi {
  demo: boolean;
  enviar(f: NovaFoto): Promise<Status>;
  observarAprovadas(cb: (l: Foto[]) => void, erro?: (e: Error) => void): Parar;
  observarTodas(cb: (l: Foto[]) => void, erro?: (e: Error) => void): Parar;
  definirStatus(id: string, status: Status): Promise<void>;
  moverSessao(id: string, sessao: string): Promise<void>;
  apagar(id: string): Promise<void>;
  observarConfig(cb: (c: ConfigTelao) => void): Parar;
  salvarConfig(p: Partial<ConfigTelao>): Promise<void>;
  entrar(email: string, senha: string): Promise<void>;
  sair(): Promise<void>;
  aoMudarLogin(cb: (email: string | null) => void): Parar;
}

/** Só aceita imagens que a própria página gerou. */
export const fotoSegura = (s: unknown) => (typeof s === "string" && s.startsWith("data:image/jpeg;base64,") ? s : "");

/* ---------------- Firebase ---------------- */
function criarFirebase(): MuralApi {
  const col = () => collection(db(), "homenagens");
  const cfgRef = () => doc(db(), "config", EVENTO);
  const mapear = (docs: { id: string; data: () => Record<string, unknown> }[]): Foto[] =>
    docs.map((d) => {
      const x = d.data();
      const ts = x.criadoEm as { toMillis?: () => number } | null;
      return {
        id: d.id,
        foto: fotoSegura(x.foto),
        autor: String(x.autor ?? ""),
        para: String(x.para ?? ""),
        mensagem: x.mensagem ? String(x.mensagem) : undefined,
        sessao: x.turma ? String(x.turma) : undefined,
        status: (x.status as Status) ?? "pendente",
        criadoEm: ts?.toMillis?.() ?? Date.now(),
      };
    });

  return {
    demo: false,
    async enviar(f) {
      let status: Status = "pendente";
      let sessao = "";
      try {
        const c = await getDoc(cfgRef());
        if (c.exists() && c.data().autoAprovar) status = "aprovado";
        if (c.exists() && typeof c.data().sessaoAtiva === "string") sessao = c.data().sessaoAtiva.slice(0, 40);
      } catch { /* sem config: fica pendente e sem sessão */ }
      const dados: Record<string, unknown> = { foto: f.foto, autor: f.autor, para: f.para, evento: EVENTO, status, criadoEm: serverTimestamp() };
      if (f.mensagem) dados.mensagem = f.mensagem;
      if (sessao) dados.turma = sessao;
      await addDoc(col(), dados);
      return status;
    },
    observarAprovadas: (cb, erro) =>
      onSnapshot(query(col(), where("evento", "==", EVENTO), where("status", "==", "aprovado")), (s) => cb(mapear(s.docs)), erro),
    observarTodas: (cb, erro) =>
      onSnapshot(query(col(), where("evento", "==", EVENTO)), (s) => cb(mapear(s.docs)), erro),
    definirStatus: (id, status) => updateDoc(doc(db(), "homenagens", id), { status }),
    moverSessao: (id, sessao) => updateDoc(doc(db(), "homenagens", id), { turma: sessao || deleteField() }),
    apagar: (id) => deleteDoc(doc(db(), "homenagens", id)),
    observarConfig: (cb) =>
      onSnapshot(cfgRef(), (s) => cb({ ...CONFIG_PADRAO, ...(s.exists() ? (s.data() as Partial<ConfigTelao>) : {}) }), () => cb({ ...CONFIG_PADRAO })),
    salvarConfig: (p) => setDoc(cfgRef(), p, { merge: true }),
    entrar: async (email, senha) => { await signInWithEmailAndPassword(auth(), email, senha); },
    sair: () => signOut(auth()),
    aoMudarLogin: (cb) => onAuthStateChanged(auth(), (u) => cb(u?.email ?? null)),
  };
}

/* ---------------- Demo (?demo na URL): dados de exemplo só na memória, nada vai ao Firebase ---------------- */
const NOMES = ["Ana Clara", "Theo", "Maitê", "Coreografia Last Whisper", "Lívia", "Davi", "Helô", "Turma Jazz Funk", "Rafa", "Bia", "Caio", "Lara", "Grupo DAWA", "Nena", "Pedro", "Gabi"];
const AUTORES = ["Carla, mãe da Ana", "Vó Lúcia", "Pai e mãe", "Tia Carol", "Família Souza", "Dinda Rê", "Marcos", "Irmão Gui"];
const RECADOS = ["Hoje o palco é seu!", "Orgulho define.", "", "Do ensaio ao palco: a gente viu cada passo.", "", "Brilha, meu amor!"];
const CORES = ["#f37f9c", "#e8242f", "#cfcfd6", "#f6c6d1", "#8d8890", "#b8329a"];

function fotoExemplo(k: number) {
  const c = document.createElement("canvas");
  c.width = 480; c.height = 600;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 480, 600);
  gr.addColorStop(0, CORES[k % 6]); gr.addColorStop(1, "#1a1020");
  g.fillStyle = gr; g.fillRect(0, 0, 480, 600);
  g.fillStyle = "rgba(255,255,255,.22)";
  g.beginPath(); g.arc(240 + ((k * 37) % 60) - 30, 250, 120, 0, 7); g.fill();
  g.beginPath(); g.ellipse(240, 600, 190, 170, 0, 0, 7); g.fill();
  return c.toDataURL("image/jpeg", 0.75);
}

function criarDemo(qtd: number): MuralApi {
  const SESSOES: Sessao[] = [
    { id: "s1", nome: "1ª sessão · 15h", linkFotos: "https://www.instagram.com/under7artes/" },
    { id: "s2", nome: "2ª sessão · 18h" },
    { id: "s3", nome: "3ª sessão · 20h30" },
  ];
  let fotos: Foto[] = Array.from({ length: qtd }, (_, k) => ({
    id: "demo" + k, foto: fotoExemplo(k), autor: AUTORES[k % AUTORES.length], para: NOMES[k % NOMES.length],
    mensagem: RECADOS[k % RECADOS.length] || undefined, sessao: SESSOES[k % 3].id,
    status: k % 5 === 4 ? "pendente" : "aprovado", criadoEm: Date.now() - (qtd - k) * 45000,
  }));
  let cfg: ConfigTelao = { ...CONFIG_PADRAO, sessoes: SESSOES, sessaoAtiva: "s1" };
  let email: string | null = null;
  const ouv = new Set<() => void>();
  const avisar = () => ouv.forEach((f) => f());
  const ouvir = (f: () => void) => { ouv.add(f); f(); return () => { ouv.delete(f); }; };
  const loginOuv = new Set<(e: string | null) => void>();

  // Simula público chegando: uma foto nova a cada 9 s no telão de demonstração.
  let n = qtd;
  setInterval(() => {
    if (n > qtd + 30) return;
    fotos = [...fotos, { id: "demo" + n, foto: fotoExemplo(n), autor: AUTORES[n % AUTORES.length], para: NOMES[n % NOMES.length], mensagem: RECADOS[n % RECADOS.length] || undefined, sessao: cfg.sessaoAtiva || undefined, status: "aprovado", criadoEm: Date.now() }];
    n++; avisar();
  }, 9000);

  return {
    demo: true,
    async enviar(f) { fotos = [...fotos, { ...f, id: "demo" + n++, sessao: cfg.sessaoAtiva || undefined, status: cfg.autoAprovar ? "aprovado" : "pendente", criadoEm: Date.now() }]; avisar(); return cfg.autoAprovar ? "aprovado" : "pendente"; },
    observarAprovadas: (cb) => ouvir(() => cb(fotos.filter((f) => f.status === "aprovado"))),
    observarTodas: (cb) => ouvir(() => cb(fotos)),
    async definirStatus(id, status) { fotos = fotos.map((f) => (f.id === id ? { ...f, status } : f)); avisar(); },
    async moverSessao(id, sessao) { fotos = fotos.map((f) => (f.id === id ? { ...f, sessao: sessao || undefined } : f)); avisar(); },
    async apagar(id) { fotos = fotos.filter((f) => f.id !== id); avisar(); },
    observarConfig: (cb) => ouvir(() => cb(cfg)),
    async salvarConfig(p) { cfg = { ...cfg, ...p }; avisar(); },
    async entrar(e) { email = e || "demo"; loginOuv.forEach((f) => f(email)); },
    async sair() { email = null; loginOuv.forEach((f) => f(null)); },
    aoMudarLogin(cb) { loginOuv.add(cb); cb(email); return () => { loginOuv.delete(cb); }; },
  };
}

let instancia: MuralApi | undefined;

export function mural(): MuralApi {
  if (instancia) return instancia;
  const p = new URLSearchParams(window.location.search);
  instancia = p.has("demo") ? criarDemo(Number(p.get("demo")) || 14) : criarFirebase();
  return instancia;
}
