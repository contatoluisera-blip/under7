"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Camera, Check, Plus, RotateCcw } from "lucide-react";
import clsx from "clsx";
import { Estrela, Faixa, Ingresso, Raio, TituloPremium, Vinil } from "@/components/marca";
import { mural, type Status } from "@/lib/mural";
import { prepararFoto } from "@/lib/foto";

type Etapa = "abertura" | "foto" | "dados" | "enviando" | "feito";
const mola = { type: "spring", stiffness: 220, damping: 24 } as const;

export default function PaginaPais() {
  const [etapa, setEtapa] = useState<Etapa>("abertura");
  const [foto, setFoto] = useState("");
  const [autor, setAutor] = useState("");
  const [para, setPara] = useState("");
  const [recado, setRecado] = useState("");
  const [comRecado, setComRecado] = useState(false);
  const [ok, setOk] = useState(false);
  const [erro, setErro] = useState("");
  const [status, setStatus] = useState<Status>("pendente");
  const [processando, setProcessando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { window.scrollTo(0, 0); }, [etapa]);

  async function escolherFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setErro(""); setProcessando(true);
    try { setFoto(await prepararFoto(f)); }
    catch { setErro("Não consegui abrir essa foto. Tente outra ou tire uma nova."); }
    finally { setProcessando(false); }
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const falta = !autor.trim() ? "Escreva seu nome." : !para.trim() ? "Conte quem ou qual coreografia você veio assistir." : !ok ? "Marque a autorização para aparecer no telão." : "";
    if (falta) { setErro(falta); return; }
    setErro(""); setEtapa("enviando");
    try {
      const [s] = await Promise.all([
        mural().enviar({ foto, autor: autor.trim(), para: para.trim(), mensagem: comRecado && recado.trim() ? recado.trim() : undefined }),
        new Promise((r) => setTimeout(r, 1400)), // deixa a animação de envio respirar
      ]);
      setStatus(s); setEtapa("feito");
    } catch (err) {
      console.error(err);
      setErro("Não foi possível enviar agora. Confira a internet e tente de novo.");
      setEtapa("dados");
    }
  }

  function recomecar() {
    setFoto(""); setPara(""); setRecado(""); setComRecado(false); setErro(""); setEtapa("foto");
  }

  return (
    <main className="relative min-h-dvh overflow-x-clip bg-tinta">
      <input ref={inputRef} type="file" accept="image/*" capture="user" className="sr-only" onChange={escolherFoto} aria-label="Tirar selfie ou escolher foto" />
      <AnimatePresence mode="wait">
        {etapa === "abertura" && <Abertura key="a" onComecar={() => setEtapa("foto")} />}

        {etapa === "foto" && (
          <Passo key="f" n={1} titulo="Sua selfie" sub="Pode ser com a família toda.">
            <div className="relative mx-auto w-full max-w-[380px]">
              <AnimatePresence mode="wait">
                {foto ? (
                  <motion.div key="p" initial={{ y: -60, rotate: -14, opacity: 0 }} animate={{ y: 0, rotate: -3, opacity: 1 }} exit={{ scale: .9, opacity: 0 }} transition={mola}
                    className="polaroid relative aspect-[4/5] overflow-hidden rounded-2xl bg-off">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={foto} alt="Sua selfie" className="h-full w-full object-cover" />
                  </motion.div>
                ) : (
                  <motion.button key="v" type="button" onClick={() => inputRef.current?.click()} disabled={processando}
                    initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .96 }}
                    className="group relative grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-[28px] bg-palco">
                    <Visor />
                    <span className="relative grid justify-items-center gap-4 text-center">
                      <motion.span animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 2.2 }}
                        className="grid size-24 place-items-center rounded-full bg-rosa text-tinta shadow-[0_0_0_10px_rgba(255,79,216,.18)]">
                        {processando ? <RotateCcw className="size-10 animate-spin" /> : <Camera className="size-10" strokeWidth={2.2} />}
                      </motion.span>
                      <span className="text-xl font-extrabold">{processando ? "Preparando a foto…" : "Toque para tirar"}</span>
                      <span className="text-sm text-cinza">ou escolha uma da galeria</span>
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
            <Erro texto={erro} />
            {foto && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25 }} className="grid gap-3">
                <Botao onClick={() => setEtapa("dados")}>Usar esta foto <ArrowRight className="size-5" /></Botao>
                <Botao variante="sec" onClick={() => inputRef.current?.click()}><RotateCcw className="size-4" /> Tirar outra</Botao>
              </motion.div>
            )}
          </Passo>
        )}

        {etapa === "dados" && (
          <Passo key="d" n={2} titulo="Quem é você?" sub="E quem você veio aplaudir hoje.">
            <form onSubmit={enviar} className="grid gap-5" noValidate>
              <div className="flex items-center gap-4">
                <motion.div initial={{ scale: .6, rotate: -20 }} animate={{ scale: 1, rotate: -6 }} className="polaroid aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={foto} alt="" className="h-full w-full object-cover" />
                </motion.div>
                <button type="button" onClick={() => setEtapa("foto")} className="min-h-11 text-sm font-semibold text-cinza underline underline-offset-4">Trocar foto</button>
              </div>
              <Campo rotulo="Seu nome" valor={autor} onChange={setAutor} placeholder="Ex.: Carla, mãe da Ana" auto="name" />
              <Campo rotulo="Veio assistir" valor={para} onChange={setPara} placeholder="Quem dança ou qual coreografia" />
              <AnimatePresence initial={false}>
                {comRecado ? (
                  <motion.label key="r" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="grid gap-2 overflow-hidden">
                    <span className="font-semibold">Seu recado <span className="font-normal text-cinza">(opcional)</span></span>
                    <textarea value={recado} onChange={(e) => setRecado(e.target.value)} maxLength={160} rows={3} placeholder="Hoje o palco é seu!"
                      className="w-full resize-none rounded-2xl border-2 border-transparent bg-off px-4 py-3 text-base text-tinta outline-none focus:border-rosa" />
                    <span className="text-right text-xs text-cinza">{recado.length}/160</span>
                  </motion.label>
                ) : (
                  <motion.button key="b" type="button" onClick={() => setComRecado(true)} exit={{ opacity: 0 }}
                    className="flex min-h-12 items-center gap-2 justify-self-start rounded-full border-2 border-dashed border-white/25 px-5 font-semibold text-off/80">
                    <Plus className="size-4" /> Deixar um recado
                  </motion.button>
                )}
              </AnimatePresence>
              <label className="flex cursor-pointer items-start gap-3 text-sm text-off/75">
                <span className={clsx("mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-2 transition", ok ? "border-rosa bg-rosa text-tinta" : "border-white/40")}>
                  {ok && <Check className="size-4" strokeWidth={3} />}
                </span>
                <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="sr-only" />
                Autorizo a exibição desta foto no telão do espetáculo e nas redes da Under7.
              </label>
              <Erro texto={erro} />
              <Botao type="submit">Mandar para o telão <ArrowRight className="size-5" /></Botao>
            </form>
          </Passo>
        )}

        {etapa === "enviando" && <Enviando key="e" foto={foto} />}
        {etapa === "feito" && <Feito key="ok" foto={foto} para={para} status={status} onOutra={recomecar} />}
      </AnimatePresence>
    </main>
  );
}

/* ================= etapas ================= */

function Abertura({ onComecar }: { onComecar: () => void }) {
  const adesivos = [
    { el: <Vinil className="size-full animate-girar" />, cls: "-right-12 -top-10 size-40", r: 0, d: .9 },
    { el: <Estrela className="size-full" />, cls: "left-[8%] top-[5%] size-14", r: -12, d: 1.05 },
    { el: <Estrela className="size-full" cor="#f6f3ec" />, cls: "left-[34%] top-[11%] size-7", r: 10, d: 1.15 },
    { el: <Ingresso className="size-full" />, cls: "left-[5%] bottom-[11%] w-32 h-14", r: -8, d: 1.25 },
    { el: <Raio className="size-full" />, cls: "right-[10%] bottom-[10%] w-10 h-16", r: 14, d: 1.35 },
  ];
  return (
    <motion.section exit={{ y: "-100%" }} transition={{ duration: .6, ease: [.7, 0, .3, 1] }}
      className="granulado relative flex min-h-dvh flex-col overflow-hidden bg-rosa-fundo text-tinta grade-escura">
      {/* cortina de entrada */}
      <motion.div className="absolute inset-0 z-30 bg-tinta" initial={{ y: 0 }} animate={{ y: "-100%" }} transition={{ duration: .8, ease: [.7, 0, .3, 1], delay: .15 }} />
      {adesivos.map((a, i) => (
        <motion.div key={i} className={clsx("absolute z-10", a.cls)} initial={{ scale: 0, rotate: a.r - 40 }} animate={{ scale: 1, rotate: a.r }} transition={{ delay: a.d, type: "spring", stiffness: 300, damping: 14 }}>
          <div className="size-full animate-flutuar" style={{ ["--r" as string]: `${a.r}deg`, animationDelay: `${i * .7}s` }}>{a.el}</div>
        </motion.div>
      ))}
      <div className="relative z-20 flex flex-1 flex-col justify-center gap-6 px-6 pt-24 pb-28">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .7 }} className="text-sm font-extrabold">
          Under7 Escola de Artes · 5 de dezembro
        </motion.p>
        <TituloPremium atraso={.75} className="text-[clamp(60px,20vw,150px)]" />
        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }} className="max-w-[26ch] text-xl font-bold leading-snug">
          Tire uma selfie, conte quem você veio assistir e apareça no telão no final do espetáculo.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.75, ...mola }}>
          <button onClick={onComecar}
            className="group mt-2 inline-flex min-h-16 w-full max-w-sm items-center justify-between rounded-full bg-tinta pl-7 pr-2 text-lg font-extrabold text-off transition active:scale-[.98]">
            Quero aparecer no telão
            <span className="grid size-12 place-items-center rounded-full bg-lima text-tinta transition group-hover:translate-x-1"><ArrowRight className="size-6" /></span>
          </button>
        </motion.div>
      </div>
      <motion.div initial={{ y: 60 }} animate={{ y: 0 }} transition={{ delay: 1.1, ...mola }} className="relative z-20 -rotate-2 bg-tinta py-3 text-2xl text-rosa">
        <Faixa texto="Under Premium" />
      </motion.div>
      <div className="h-6" />
    </motion.section>
  );
}

function Passo({ n, titulo, sub, children }: { n: number; titulo: string; sub: string; children: React.ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={mola}
      className="grade min-h-dvh px-5 pb-12 pt-6">
      <div className="mx-auto grid max-w-md gap-6">
        <header className="grid gap-4">
          <div className="flex items-center justify-between text-sm font-bold">
            <span className="font-display text-lg uppercase tracking-wide">Under <span className="font-sans italic font-black normal-case text-rosa">Premium</span></span>
            <span className="text-cinza">{n} de 2</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <motion.div className="h-full rounded-full bg-rosa" initial={{ width: `${(n - 1) * 50}%` }} animate={{ width: `${n * 50}%` }} transition={{ duration: .6 }} />
          </div>
          <div>
            <h2 className="font-display text-5xl uppercase leading-none">{titulo}</h2>
            <p className="mt-2 text-off/70">{sub}</p>
          </div>
        </header>
        {children}
      </div>
    </motion.section>
  );
}

function Enviando({ foto }: { foto: string }) {
  return (
    <motion.section exit={{ opacity: 0 }} className="grid min-h-dvh place-items-center bg-tinta grade px-6">
      <div className="grid justify-items-center gap-8">
        <motion.div className="polaroid aspect-[4/5] w-56 overflow-hidden rounded-xl" initial={{ scale: .5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, y: [0, -18, 0], rotate: [-4, 3, -4] }}
          transition={{ scale: { type: "spring", stiffness: 200, damping: 16 }, opacity: { duration: .3 }, y: { repeat: Infinity, duration: 1.6, ease: "easeInOut" }, rotate: { repeat: Infinity, duration: 1.6, ease: "easeInOut" } }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt="" className="h-full w-full object-cover" />
        </motion.div>
        <p className="font-display text-3xl uppercase">Subindo pro telão…</p>
      </div>
    </motion.section>
  );
}

function Feito({ foto, para, status, onOutra }: { foto: string; para: string; status: Status; onOutra: () => void }) {
  const raios = Array.from({ length: 14 }, (_, i) => i);
  return (
    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="granulado relative grid min-h-dvh place-items-center overflow-hidden bg-rosa-fundo px-6 py-12 text-tinta grade-escura">
      {raios.map((i) => {
        const ang = (i / raios.length) * Math.PI * 2, dist = 160 + (i % 3) * 50;
        return (
          <motion.div key={i} className="absolute left-1/2 top-[38%] size-7" initial={{ x: -14, y: -14, scale: 0 }}
            animate={{ x: Math.cos(ang) * dist - 14, y: Math.sin(ang) * dist - 14, scale: [0, 1.2, 1], rotate: 180 }}
            transition={{ delay: .3 + (i % 4) * .05, duration: .9, ease: "easeOut" }}>
            <Estrela className="size-full" cor={i % 2 ? "#d7ff3a" : "#f6f3ec"} />
          </motion.div>
        );
      })}
      <div className="relative z-10 grid max-w-sm justify-items-center gap-6 text-center">
        <motion.div initial={{ scale: .4, rotate: -20, y: 80 }} animate={{ scale: 1, rotate: -4, y: 0 }} transition={{ type: "spring", stiffness: 180, damping: 13 }}
          className="relative w-60 rounded-xl bg-off p-3 pb-12 shadow-[14px_14px_0_#0a0a0b]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt="Sua selfie" className="aspect-[4/5] w-full rounded-md object-cover" />
          <p className="absolute inset-x-3 bottom-3 truncate font-display text-xl uppercase">{para}</p>
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5 }} className="font-display text-6xl uppercase leading-[.9]">
          Foi pro<br /><span className="font-sans italic font-black normal-case">telão!</span>
        </motion.h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .7 }} className="text-lg font-bold">
          {status === "aprovado" ? "Sua foto já está no mosaico. Fique de olho no final do espetáculo." : "A equipe confere e ela entra no mosaico. Fique de olho no final do espetáculo."}
        </motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .9 }} className="w-full">
          <button onClick={onOutra} className="min-h-14 w-full rounded-full border-[3px] border-tinta font-extrabold">Enviar outra foto</button>
        </motion.div>
      </div>
    </motion.section>
  );
}

/* ================= peças ================= */

function Visor() {
  const canto = "absolute size-10 border-rosa";
  return (
    <motion.div aria-hidden className="absolute inset-5" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .2, ...mola }}>
      <span className={`${canto} left-0 top-0 rounded-tl-2xl border-l-4 border-t-4`} />
      <span className={`${canto} right-0 top-0 rounded-tr-2xl border-r-4 border-t-4`} />
      <span className={`${canto} bottom-0 left-0 rounded-bl-2xl border-b-4 border-l-4`} />
      <span className={`${canto} bottom-0 right-0 rounded-br-2xl border-b-4 border-r-4`} />
      <span className="absolute left-0 top-0 flex items-center gap-2 pl-14 pt-2 text-xs font-bold text-rosa">
        <motion.span className="size-2 rounded-full bg-rosa" animate={{ opacity: [1, .2, 1] }} transition={{ repeat: Infinity, duration: 1.2 }} /> REC
      </span>
    </motion.div>
  );
}

function Campo({ rotulo, valor, onChange, placeholder, auto = "off" }: { rotulo: string; valor: string; onChange: (v: string) => void; placeholder: string; auto?: string }) {
  return (
    <label className="grid gap-2">
      <span className="font-semibold">{rotulo}</span>
      <input value={valor} onChange={(e) => onChange(e.target.value)} maxLength={40} autoComplete={auto} placeholder={placeholder}
        className="min-h-14 w-full rounded-2xl border-2 border-transparent bg-off px-4 text-base text-tinta outline-none transition placeholder:text-cinza focus:border-rosa focus:shadow-[0_0_0_4px_rgba(255,79,216,.25)]" />
    </label>
  );
}

function Botao({ children, variante = "pri", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "pri" | "sec" }) {
  return (
    <button type="button" {...p}
      className={clsx("inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-6 text-lg font-extrabold transition active:scale-[.98] disabled:opacity-50",
        variante === "pri" ? "bg-rosa text-tinta shadow-[0_10px_30px_-8px_rgba(255,79,216,.6)]" : "border-2 border-white/30 text-off")}>
      {children}
    </button>
  );
}

function Erro({ texto }: { texto: string }) {
  return (
    <AnimatePresence>
      {texto && (
        <motion.p role="alert" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} exit={{ opacity: 0 }} className="font-semibold text-[#ff8a8a]">
          {texto}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
