"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Check, ExternalLink, Images, Layers, LogOut, Music, Pause, Pencil, Play, Plus, Radio, Trash2, Undo2, X } from "lucide-react";
import clsx from "clsx";
import { MarcaMini } from "@/components/marca";
import { CONFIG_PADRAO, mural, novoIdSessao, sessaoDa, type ConfigTelao, type Foto, type Modo, type Sessao, type Status } from "@/lib/mural";

const TODAS = "*", SEM = "-";

const ABAS: { id: Status; nome: string; vazio: string }[] = [
  { id: "pendente", nome: "Para aprovar", vazio: "Nenhuma foto esperando aprovação." },
  { id: "aprovado", nome: "No telão", vazio: "Nenhuma foto no telão ainda." },
  { id: "recusado", nome: "Recusadas", vazio: "Nenhuma foto recusada." },
];

const MODOS: { id: Modo; nome: string; sub: string; icone: React.ReactNode }[] = [
  { id: "aovivo", nome: "Ao vivo", sub: "QR + mosaico", icone: <Radio className="size-5" /> },
  { id: "final", nome: "Final", sub: "Fotos + dedicatória", icone: <Play className="size-5" /> },
  { id: "pausa", nome: "Pausa", sub: "Só a marca", icone: <Pause className="size-5" /> },
  { id: "fotos", nome: "Fotos oficiais", sub: "QR das fotos", icone: <Images className="size-5" /> },
  { id: "musica", nome: "Música", sub: "QR do Spotify", icone: <Music className="size-5" /> },
];

export default function Equipe() {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [cfg, setCfg] = useState<ConfigTelao>(CONFIG_PADRAO);
  const [aba, setAba] = useState<Status>("pendente");
  const [erro, setErro] = useState("");
  // qual sessão a lista de fotos mostra; segue a sessão ativa até a equipe escolher outra
  const [verEscolhida, setVer] = useState<string | null>(null);
  const temSessoes = cfg.sessoes.length > 0;
  const ver = !temSessoes ? TODAS : verEscolhida ?? (cfg.sessaoAtiva || TODAS);

  useEffect(() => mural().aoMudarLogin(setEmail), []);
  useEffect(() => {
    if (!email) return;
    const api = mural();
    const p1 = api.observarTodas(setFotos, () => setErro("Este e-mail não tem permissão para ver as fotos. Inclua-o nas regras do Firestore."));
    const p2 = api.observarConfig(setCfg);
    return () => { p1(); p2(); };
  }, [email]);

  const daVez = useMemo(() => (ver === TODAS ? fotos : fotos.filter((f) => sessaoDa(f, cfg) === (ver === SEM ? "" : ver))), [fotos, ver, cfg]);
  const contagem = useMemo(() => Object.fromEntries(ABAS.map((a) => [a.id, daVez.filter((f) => f.status === a.id).length])) as Record<Status, number>, [daVez]);
  const lista = useMemo(() => daVez.filter((f) => f.status === aba).sort((a, b) => (aba === "pendente" ? a.criadoEm - b.criadoEm : b.criadoEm - a.criadoEm)), [daVez, aba]);
  const semSessao = useMemo(() => (temSessoes ? fotos.filter((f) => !sessaoDa(f, cfg)).length : 0), [fotos, cfg, temSessoes]);

  const falhou = (e: unknown) => { console.error(e); setErro("Não consegui salvar. Confira a internet e se este e-mail é da equipe."); };
  const salvar = (p: Partial<ConfigTelao>) => { setErro(""); mural().salvarConfig(p).catch(falhou); };
  const mudar = (id: string, s: Status) => { setErro(""); mural().definirStatus(id, s).catch(falhou); };
  const mover = (id: string, sessao: string) => { setErro(""); mural().moverSessao(id, sessao).catch(falhou); };

  if (email === undefined) return <main className="min-h-dvh bg-tinta" />;
  if (!email) return <Login />;

  return (
    <main className="min-h-dvh bg-tinta pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-5">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-end gap-3"><MarcaMini className="text-2xl" /><span className="font-display text-xl uppercase text-rosa">· equipe</span></h1>
          <div className="flex items-center gap-3 text-sm text-cinza">
            {email}
            <button onClick={() => mural().sair()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 px-4 font-bold text-off"><LogOut className="size-4" /> Sair</button>
          </div>
        </header>

        <Sessoes cfg={cfg} fotos={fotos} onSalvar={salvar} />

        <section className="papel granulado relative mb-6 grid gap-4 overflow-hidden rounded-3xl p-4 text-tinta sm:p-5">
          <h2 className="text-sm font-extrabold">O que o telão mostra agora</h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {MODOS.map((m) => (
              <button key={m.id} onClick={() => salvar({ modo: m.id, comando: Date.now() })}
                className={clsx("relative grid min-h-20 justify-items-center gap-1 rounded-2xl p-2 text-center font-extrabold transition", cfg.modo === m.id ? "text-off" : "bg-tinta/10")}>
                {cfg.modo === m.id && <motion.span layoutId="modo" className="absolute inset-0 rounded-2xl bg-tinta" transition={{ type: "spring", stiffness: 300, damping: 28 }} />}
                <span className="relative">{m.icone}</span>
                <span className="relative">{m.nome}</span>
                <span className="relative text-[11px] font-semibold opacity-70">{m.sub}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold">
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2">
              <input type="checkbox" checked={cfg.autoAprovar} onChange={(e) => salvar({ autoAprovar: e.target.checked })} className="size-5 accent-tinta" />
              Aprovar tudo automaticamente
            </label>
            <a href="/premium/telao" target="_blank" className="inline-flex items-center gap-1 underline underline-offset-4">Abrir telão <ExternalLink className="size-3.5" /></a>
            <a href="/premium" target="_blank" className="inline-flex items-center gap-1 underline underline-offset-4">Página dos pais <ExternalLink className="size-3.5" /></a>
            <a href="/premium/fotos" target="_blank" className="inline-flex items-center gap-1 underline underline-offset-4">Página das fotos oficiais <ExternalLink className="size-3.5" /></a>
          </div>
          <Textos cfg={cfg} onSalvar={salvar} />
        </section>

        {temSessoes && (
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm font-bold">
            <span className="text-cinza">Fotos de:</span>
            {[{ id: TODAS, nome: "Todas" }, ...cfg.sessoes, ...(semSessao ? [{ id: SEM, nome: `Sem sessão (${semSessao})` }] : [])].map((x) => (
              <button key={x.id} onClick={() => setVer(x.id)}
                className={clsx("min-h-10 rounded-full border px-3", ver === x.id ? "border-rosa bg-rosa text-tinta" : "border-white/20 text-off", x.id === SEM && ver !== x.id && "border-[#ff8a8a] text-[#ff8a8a]")}>
                {x.nome}{x.id === cfg.sessaoAtiva && " ●"}
              </button>
            ))}
          </div>
        )}

        <div className="mb-4 flex flex-wrap items-center gap-2">
          {ABAS.map((a) => (
            <button key={a.id} onClick={() => setAba(a.id)} className={clsx("relative inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-extrabold", aba === a.id ? "text-tinta" : "bg-white/10")}>
              {aba === a.id && <motion.span layoutId="aba" className="absolute inset-0 rounded-full bg-off" transition={{ type: "spring", stiffness: 300, damping: 28 }} />}
              <span className="relative">{a.nome}</span>
              <span className="relative rounded-full bg-rosa px-2 text-xs text-tinta">{contagem[a.id]}</span>
            </button>
          ))}
          {aba === "pendente" && lista.length > 1 && (
            <button onClick={() => lista.forEach((f) => mudar(f.id, "aprovado"))} className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-rosa px-4 font-extrabold text-tinta shadow-[3px_3px_0_#e8242f]">
              <Check className="size-4" /> Aprovar todas
            </button>
          )}
        </div>
        {erro && <p role="alert" className="mb-3 font-semibold text-[#ff8a8a]">{erro}</p>}

        <motion.div layout className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
          <AnimatePresence mode="popLayout">
            {lista.map((f) => (
              <motion.article key={f.id} layout initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .8 }}
                className="grid grid-rows-[auto_1fr_auto] overflow-hidden rounded-2xl bg-palco">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.foto} alt={`Selfie de ${f.autor}`} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                <div className="grid content-start gap-1 px-3 pt-3">
                  <p className="text-xs font-bold text-rosa">{f.autor} veio assistir</p>
                  <p className="font-extrabold leading-tight [overflow-wrap:anywhere]">{f.para}</p>
                  {f.mensagem && <p className="text-sm text-off/80 [overflow-wrap:anywhere]">{f.mensagem}</p>}
                  <p className="text-xs text-cinza">{new Date(f.criadoEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</p>
                  {temSessoes && (
                    <label className="mt-1 grid gap-0.5 text-[11px] font-bold text-cinza">
                      Sessão
                      <select value={sessaoDa(f, cfg)} onChange={(e) => mover(f.id, e.target.value)}
                        className={clsx("min-h-9 rounded-lg bg-tinta px-2 text-sm font-semibold text-off outline-none focus:ring-2 focus:ring-rosa", !sessaoDa(f, cfg) && "text-[#ff8a8a]")}>
                        {!sessaoDa(f, cfg) && <option value="">Sem sessão</option>}
                        {cfg.sessoes.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
                      </select>
                    </label>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 p-3">
                  {f.status !== "aprovado"
                    ? <Acao cor="rosa" onClick={() => mudar(f.id, "aprovado")}><Check className="size-4" /> Aprovar</Acao>
                    : <Acao cor="neutro" onClick={() => mudar(f.id, "pendente")}><Undo2 className="size-4" /> Tirar</Acao>}
                  {f.status !== "recusado"
                    ? <Acao cor="perigo" onClick={() => mudar(f.id, "recusado")}><X className="size-4" /> Recusar</Acao>
                    : <Acao cor="perigo" onClick={() => mural().apagar(f.id).catch(falhou)}><Trash2 className="size-4" /> Apagar</Acao>}
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
        {!lista.length && <p className="py-16 text-center text-cinza">{ABAS.find((a) => a.id === aba)!.vazio}</p>}
      </div>
    </main>
  );
}

/** Sessões do espetáculo: cada uma tem suas selfies, seu mosaico e o link das fotos oficiais. */
function Sessoes({ cfg, fotos, onSalvar }: { cfg: ConfigTelao; fotos: Foto[]; onSalvar: (p: Partial<ConfigTelao>) => void }) {
  const [nova, setNova] = useState("");
  const [editando, setEditando] = useState<string | null>(null);
  const sessoes = cfg.sessoes;
  const conta = (id: string) => fotos.filter((f) => f.sessao === id).length;
  const trocar = (id: string, p: Partial<Sessao>) => onSalvar({ sessoes: sessoes.map((s) => (s.id === id ? { ...s, ...p } : s)) });

  const criar = () => {
    const nome = nova.trim().slice(0, 40);
    if (!nome) return;
    const s: Sessao = { id: novoIdSessao(nome), nome };
    // a primeira sessão criada já fica ativa
    onSalvar({ sessoes: [...sessoes, s], ...(sessoes.length ? {} : { sessaoAtiva: s.id }) });
    setNova("");
  };
  const remover = (s: Sessao) => {
    const n = conta(s.id);
    if (!confirm(`Remover a sessão "${s.nome}"?${n ? ` As ${n} fotos dela ficam em "Sem sessão" e podem ser movidas para outra.` : ""}`)) return;
    const resto = sessoes.filter((x) => x.id !== s.id);
    onSalvar({ sessoes: resto, ...(cfg.sessaoAtiva === s.id ? { sessaoAtiva: resto[0]?.id ?? "" } : {}) });
  };

  return (
    <section className="mb-6 grid gap-3 rounded-3xl border border-white/10 bg-palco p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-extrabold"><Layers className="size-4 text-rosa" /> Sessões do espetáculo</h2>
        <p className="text-xs text-cinza">A sessão ativa recebe as selfies novas e é a única que aparece no telão.</p>
      </div>

      {!sessoes.length && (
        <p className="rounded-2xl bg-white/5 p-3 text-sm text-off/80">
          Nenhuma sessão criada: o telão mostra todas as fotos juntas. Crie uma sessão para cada apresentação (ex.: &quot;1ª sessão · 15h&quot;).
        </p>
      )}

      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {sessoes.map((s) => {
          const ativa = cfg.sessaoAtiva === s.id;
          return (
            <li key={s.id} className={clsx("grid gap-2 rounded-2xl p-3 transition", ativa ? "bg-rosa text-tinta" : "bg-white/5")}>
              <div className="flex items-start justify-between gap-2">
                {editando === s.id ? (
                  <input autoFocus defaultValue={s.nome} maxLength={40}
                    onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== s.nome) trocar(s.id, { nome: v }); setEditando(null); }}
                    onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setEditando(null); }}
                    className="min-h-10 w-full rounded-lg bg-white px-2 font-extrabold text-tinta outline-none" />
                ) : (
                  <p className="font-extrabold leading-tight">{s.nome}</p>
                )}
                <span className={clsx("shrink-0 rounded-full px-2 text-xs font-extrabold", ativa ? "bg-tinta text-rosa" : "bg-white/10")}>{conta(s.id)} fotos</span>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs font-extrabold">
                {ativa
                  ? <span className="inline-flex min-h-9 items-center gap-1 rounded-full bg-tinta px-3 text-off"><Radio className="size-3.5 text-rosa" /> Ativa no telão</span>
                  : <button onClick={() => onSalvar({ sessaoAtiva: s.id })} className="inline-flex min-h-9 items-center gap-1 rounded-full bg-off px-3 text-tinta">Ativar esta sessão</button>}
                <button onClick={() => setEditando(s.id)} aria-label={`Renomear ${s.nome}`} className={clsx("inline-flex min-h-9 items-center gap-1 rounded-full border px-3", ativa ? "border-tinta/30" : "border-white/20")}><Pencil className="size-3.5" /> Nome</button>
                <button onClick={() => remover(s)} aria-label={`Remover ${s.nome}`} className={clsx("inline-flex min-h-9 items-center rounded-full border px-2.5", ativa ? "border-tinta/30" : "border-white/20")}><Trash2 className="size-3.5" /></button>
              </div>
              <LinkFotos s={s} ativa={ativa} onSalvar={(linkFotos) => trocar(s.id, { linkFotos })} />
            </li>
          );
        })}
      </ul>

      <form onSubmit={(e) => { e.preventDefault(); criar(); }} className="flex gap-2">
        <input value={nova} onChange={(e) => setNova(e.target.value)} maxLength={40} placeholder={`Nome da ${sessoes.length + 1}ª sessão (ex.: ${sessoes.length + 1}ª sessão · 18h)`}
          className="min-h-11 min-w-0 flex-1 rounded-full bg-off px-4 text-base text-tinta outline-none focus:ring-2 focus:ring-rosa" />
        <button disabled={!nova.trim()} className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-rosa px-4 font-extrabold text-tinta disabled:opacity-40"><Plus className="size-4" /> Criar</button>
      </form>
    </section>
  );
}

function LinkFotos({ s, ativa, onSalvar }: { s: Sessao; ativa: boolean; onSalvar: (v: string) => void }) {
  const [v, setV] = useState(s.linkFotos ?? "");
  useEffect(() => setV(s.linkFotos ?? ""), [s.linkFotos]);
  const valido = !v || /^https:\/\/\S+$/.test(v.trim());
  const mudou = v.trim() !== (s.linkFotos ?? "");
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (valido && mudou) onSalvar(v.trim()); }} className="grid gap-1">
      <span className="flex items-center gap-1 text-[11px] font-bold opacity-75"><Camera className="size-3" /> Link das fotos oficiais (Drive, álbum…)</span>
      <span className="flex gap-1.5">
        <input value={v} onChange={(e) => setV(e.target.value)} inputMode="url" placeholder="https://… (pode colocar depois)"
          className={clsx("min-h-9 min-w-0 flex-1 rounded-lg px-2 text-sm outline-none", ativa ? "bg-white text-tinta" : "bg-tinta text-off", !valido && "ring-2 ring-[#ff5a5a]")} />
        {mudou && <button disabled={!valido} className={clsx("min-h-9 rounded-lg px-3 text-xs font-extrabold disabled:opacity-40", ativa ? "bg-tinta text-off" : "bg-rosa text-tinta")}>Salvar</button>}
      </span>
    </form>
  );
}

function Textos({ cfg, onSalvar }: { cfg: ConfigTelao; onSalvar: (p: Partial<ConfigTelao>) => void }) {
  const [aberto, setAberto] = useState(false);
  const [t, setT] = useState(cfg);
  const [salvo, setSalvo] = useState(false);
  useEffect(() => { if (!aberto) setT(cfg); }, [cfg, aberto]);
  const campo = (k: keyof ConfigTelao, rotulo: string, max: number, area = false) => (
    <label className="grid gap-1 text-sm font-bold">
      {rotulo}
      {area
        ? <textarea value={String(t[k] ?? "")} maxLength={max} rows={3} onChange={(e) => setT({ ...t, [k]: e.target.value })} className="rounded-xl bg-white px-3 py-2 text-base font-normal outline-none focus:ring-2 focus:ring-tinta" />
        : <input value={String(t[k] ?? "")} maxLength={max} onChange={(e) => setT({ ...t, [k]: e.target.value })} className="min-h-11 rounded-xl bg-white px-3 text-base font-normal outline-none focus:ring-2 focus:ring-tinta" />}
    </label>
  );
  return (
    <div className="rounded-2xl bg-tinta/10">
      <button onClick={() => setAberto(!aberto)} className="flex min-h-12 w-full items-center justify-between px-4 text-sm font-extrabold">
        Textos e ajustes do telão <span>{aberto ? "–" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {aberto && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="grid gap-3 px-4 pb-4">
              {campo("titulo", "Título", 40)}
              {campo("chamada", "Chamada ao lado do QR Code", 90)}
              {campo("dedicatoria", "Dedicatória final", 280, true)}
              {campo("assinatura", "Assinatura", 50)}
              {campo("chamadaFotos", "Texto da tela das fotos oficiais", 200, true)}
              <label className="grid gap-1 text-sm font-bold">
                Fotos por tela no final
                <span className="flex items-center gap-3">
                  <input type="number" inputMode="numeric" min={4} max={150} value={t.fotosPorTela ?? 40}
                    onChange={(e) => setT({ ...t, fotosPorTela: Number(e.target.value) })}
                    className="min-h-11 w-24 rounded-xl bg-white px-3 text-base font-normal outline-none focus:ring-2 focus:ring-tinta" />
                  <span className="text-xs font-semibold opacity-75">Passando disso, o final divide as fotos em telas iguais que se revezam.</span>
                </span>
              </label>
              <button onClick={() => { onSalvar({ titulo: t.titulo.trim(), chamada: t.chamada.trim(), dedicatoria: t.dedicatoria.trim(), assinatura: t.assinatura.trim(), chamadaFotos: (t.chamadaFotos ?? "").trim(), fotosPorTela: Math.min(150, Math.max(4, Math.round(Number(t.fotosPorTela) || 40))) }); setSalvo(true); setTimeout(() => setSalvo(false), 1500); }}
                className="min-h-12 rounded-full bg-tinta font-extrabold text-off">{salvo ? "Salvo" : "Salvar"}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Acao({ cor, children, onClick }: { cor: "rosa" | "perigo" | "neutro"; children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className={clsx("inline-flex min-h-11 items-center justify-center gap-1 rounded-full px-2 text-sm font-extrabold transition active:scale-95",
      cor === "rosa" && "bg-rosa text-tinta", cor === "perigo" && "bg-[#ff5a5a] text-tinta", cor === "neutro" && "border border-white/25 text-off")}>
      {children}
    </button>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  return (
    <main className="grid min-h-dvh place-items-center bg-tinta px-4">
      <motion.form initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 200, damping: 22 }}
        onSubmit={async (e) => {
          e.preventDefault(); setErro(""); setEnviando(true);
          try { await mural().entrar(email.trim(), senha); } catch { setErro("E-mail ou senha incorretos."); } finally { setEnviando(false); }
        }}
        className="grid w-full max-w-sm gap-4 rounded-3xl bg-palco p-7">
        <h1 className="font-display text-4xl uppercase leading-none">Equipe<br /><MarcaMini className="mt-2 text-2xl" /></h1>
        <label className="grid gap-1 text-sm font-bold">E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required className="min-h-12 rounded-xl bg-off px-3 text-base font-normal text-tinta outline-none focus:ring-2 focus:ring-rosa" /></label>
        <label className="grid gap-1 text-sm font-bold">Senha<input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required className="min-h-12 rounded-xl bg-off px-3 text-base font-normal text-tinta outline-none focus:ring-2 focus:ring-rosa" /></label>
        {erro && <p role="alert" className="font-semibold text-[#ff8a8a]">{erro}</p>}
        <button disabled={enviando} className="min-h-12 rounded-full bg-rosa font-extrabold text-tinta disabled:opacity-50">{enviando ? "Entrando…" : "Entrar"}</button>
      </motion.form>
    </main>
  );
}
