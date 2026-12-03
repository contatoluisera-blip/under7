"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Camera, Check, Plus, RotateCcw } from "lucide-react";
import clsx from "clsx";
import { ATRACOES, Brilho, CirculoTracejado, Escorrido, Explosao, Faixa, GloboDisco, LogoPremium, SeloData } from "@/components/marca";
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
            <div className="relative mx-auto w-full max-w-[340px]">
              <AnimatePresence mode="wait">
                {foto ? (
                  <motion.div key="p" initial={{ y: -60, rotate: -14, opacity: 0 }} animate={{ y: 0, rotate: -3, opacity: 1 }} exit={{ scale: .9, opacity: 0 }} transition={mola}
                    className="recorte relative rounded-[18px] p-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={foto} alt="Sua selfie" className="aspect-[4/5] w-full rounded-xl object-cover grayscale-[15%]" />
                    <Explosao className="absolute -right-5 -top-5 w-14" />
                  </motion.div>
                ) : (
                  <motion.button key="v" type="button" onClick={() => inputRef.current?.click()} disabled={processando}
                    initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .96 }}
                    className="group relative grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-[28px] bg-palco">
                    <div className="luzes-disco absolute -inset-1/2 opacity-40" />
                    <Visor />
                    <span className="relative grid justify-items-center gap-4 text-center">
                      <motion.span animate={{ scale: [1, 1.07, 1] }} transition={{ repeat: Infinity, duration: 2.2 }}
                        className="relative grid size-28 place-items-center">
                        {processando ? <RotateCcw className="size-10 animate-spin text-rosa" /> : (
                          <>
                            <div className="absolute inset-0"><GloboDisco className="w-full" /></div>
                            <span className="relative grid size-12 place-items-center rounded-full bg-tinta/80 text-off"><Camera className="size-6" strokeWidth={2.2} /></span>
                          </>
                        )}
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
                <motion.div initial={{ scale: .6, rotate: -20 }} animate={{ scale: 1, rotate: -6 }} className="recorte w-20 shrink-0 rounded-lg p-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={foto} alt="" className="aspect-[4/5] w-full rounded object-cover" />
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
                    className="flex min-h-12 items-center gap-2 justify-self-start rounded-full border-2 border-dashed border-vermelho/70 px-5 font-semibold text-off/85">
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
  return (
    <motion.section exit={{ y: "-100%" }} transition={{ duration: .6, ease: [.7, 0, .3, 1] }}
      className="papel granulado relative flex min-h-dvh flex-col overflow-hidden text-tinta">
      {/* cortina de entrada */}
      <motion.div className="absolute inset-0 z-40 bg-tinta" initial={{ y: 0 }} animate={{ y: "-100%" }} transition={{ duration: .8, ease: [.7, 0, .3, 1], delay: .15 }} />

      <Escorrido atraso={.7} className="absolute left-0 top-0 z-10 h-[46%] w-[34%]" />
      <motion.div className="absolute -right-[30%] top-[27%] z-10 w-[70%]" initial={{ x: 120, rotate: 30, opacity: 0 }} animate={{ x: 0, rotate: 0, opacity: 1 }} transition={{ delay: 1.1, type: "spring", stiffness: 70, damping: 14 }}>
        <div className="animate-flutuar">
          <GloboDisco className="w-full drop-shadow-[0_20px_30px_rgba(0,0,0,.35)]" />
        </div>
      </motion.div>
      <Brilho className="absolute left-[46%] top-[30%] z-10 w-5" atraso={.3} />
      <Brilho className="absolute right-[8%] top-[12%] z-10 w-4" atraso={1.1} cor="#e8242f" />

      <div className="relative z-20 flex flex-1 flex-col gap-7 px-6 pb-8 pt-24">
        <LogoPremium atraso={.75} className="self-start text-[clamp(52px,17vw,110px)]" />
        <SeloData atraso={1.5} className="w-[52%] max-w-[230px] text-[clamp(22px,7vw,40px)]" />

        <div className="relative mt-auto grid gap-5">
          <motion.ul initial="o" animate="v" variants={{ v: { transition: { staggerChildren: .08, delayChildren: 1.7 } } }} className="relative w-fit font-display text-lg uppercase leading-tight">
            <CirculoTracejado className="absolute -inset-x-5 -inset-y-4 h-[calc(100%+2rem)] w-[calc(100%+2.5rem)]" />
            {ATRACOES.map((a) => <motion.li key={a} variants={{ o: { opacity: 0, x: -10 }, v: { opacity: 1, x: 0 } }}>{a}</motion.li>)}
          </motion.ul>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2 }} className="max-w-[24ch] text-lg font-bold leading-snug">
            Tire uma selfie, conte quem você veio assistir e apareça no telão no final.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.15, ...mola }}>
            <button onClick={onComecar}
              className="group inline-flex min-h-16 w-full max-w-sm items-center justify-between rounded-full bg-tinta pl-7 pr-2 text-lg font-extrabold text-off shadow-[6px_6px_0_#e8242f] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-[3px_3px_0_#e8242f]">
              Quero aparecer no telão
              <span className="grid size-12 place-items-center rounded-full bg-rosa text-tinta transition group-hover:translate-x-1"><ArrowRight className="size-6" /></span>
            </button>
          </motion.div>
        </div>
      </div>
      <motion.div initial={{ y: 60 }} animate={{ y: 0 }} transition={{ delay: 1.3, ...mola }} className="relative z-20 -rotate-2 bg-tinta py-3 text-2xl text-off">
        <Faixa texto="Under7 Premium" />
      </motion.div>
      <div className="h-6" />
    </motion.section>
  );
}

function Passo({ n, titulo, sub, children }: { n: number; titulo: string; sub: string; children: React.ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={mola}
      className="relative min-h-dvh overflow-hidden px-5 pb-12 pt-6">
      <div className="luzes-disco pointer-events-none absolute -inset-1/2 opacity-25" />
      <div className="relative mx-auto grid max-w-md gap-6">
        <header className="grid gap-4">
          <div className="flex items-center justify-between text-sm font-bold">
            <span className="cromado font-letreiro text-base">UNDER7 <span className="tracking-[.3em]">PREMIUM</span></span>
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
    <motion.section exit={{ opacity: 0 }} className="relative grid min-h-dvh place-items-center overflow-hidden bg-tinta px-6">
      <div className="luzes-disco pointer-events-none absolute -inset-1/2 opacity-60" />
      <div className="relative grid justify-items-center gap-8">
        <motion.div className="recorte w-56 rounded-xl p-2" initial={{ scale: .5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, y: [0, -18, 0], rotate: [-4, 3, -4] }}
          transition={{ scale: { type: "spring", stiffness: 200, damping: 16 }, opacity: { duration: .3 }, y: { repeat: Infinity, duration: 1.6, ease: "easeInOut" }, rotate: { repeat: Infinity, duration: 1.6, ease: "easeInOut" } }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt="" className="aspect-[4/5] w-full rounded-lg object-cover" />
        </motion.div>
        <p className="font-display text-3xl uppercase">Subindo pro telão…</p>
      </div>
    </motion.section>
  );
}

function Feito({ foto, para, status, onOutra }: { foto: string; para: string; status: Status; onOutra: () => void }) {
  const raios = Array.from({ length: 12 }, (_, i) => i);
  return (
    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="papel granulado relative grid min-h-dvh place-items-center overflow-hidden px-6 py-12 text-tinta">
      {raios.map((i) => {
        const ang = (i / raios.length) * Math.PI * 2, dist = 150 + (i % 3) * 40;
        return (
          <motion.div key={i} className="absolute left-1/2 top-[30%] w-9" initial={{ x: -18, y: -18, scale: 0 }}
            animate={{ x: Math.cos(ang) * dist - 18, y: Math.sin(ang) * dist - 18, scale: [0, 1.2, 1], rotate: 120, opacity: [0, 1, .85] }}
            transition={{ delay: .3 + (i % 4) * .05, duration: .9, ease: "easeOut" }}>
            {i % 3 === 0 ? <Brilho className="w-full" cor="#ffffff" /> : <Explosao className="w-full" cor={i % 2 ? "#e8242f" : "#f37f9c"} pontas={8} />}
          </motion.div>
        );
      })}
      <div className="relative z-10 grid max-w-sm justify-items-center gap-6 text-center">
        <motion.div initial={{ scale: .4, rotate: -20, y: 80 }} animate={{ scale: 1, rotate: -4, y: 0 }} transition={{ type: "spring", stiffness: 180, damping: 13 }}
          className="recorte relative w-60 rounded-xl p-3 pb-12 shadow-[12px_12px_0_#0d0c0e]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt="Sua selfie" className="aspect-[4/5] w-full rounded-md object-cover" />
          <p className="absolute inset-x-3 bottom-3 truncate font-marcador text-xl">{para}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: .6, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: -4 }} transition={{ delay: .5, type: "spring", stiffness: 200, damping: 12 }}
          className="rasgado bg-tinta px-6 py-3">
          <h2 className="cromado font-letreiro text-4xl leading-none">FOI PRO TELÃO!</h2>
        </motion.div>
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
      <span className="absolute left-0 top-0 flex items-center gap-2 pl-14 pt-2 text-xs font-bold text-vermelho">
        <motion.span className="size-2 rounded-full bg-vermelho" animate={{ opacity: [1, .2, 1] }} transition={{ repeat: Infinity, duration: 1.2 }} /> REC
      </span>
    </motion.div>
  );
}

function Campo({ rotulo, valor, onChange, placeholder, auto = "off" }: { rotulo: string; valor: string; onChange: (v: string) => void; placeholder: string; auto?: string }) {
  return (
    <label className="grid gap-2">
      <span className="font-semibold">{rotulo}</span>
      <input value={valor} onChange={(e) => onChange(e.target.value)} maxLength={40} autoComplete={auto} placeholder={placeholder}
        className="min-h-14 w-full rounded-2xl border-2 border-transparent bg-off px-4 text-base text-tinta outline-none transition placeholder:text-cinza focus:border-rosa focus:shadow-[0_0_0_4px_rgba(243,127,156,.3)]" />
    </label>
  );
}

function Botao({ children, variante = "pri", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "pri" | "sec" }) {
  return (
    <button type="button" {...p}
      className={clsx("inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-6 text-lg font-extrabold transition active:scale-[.98] disabled:opacity-50",
        variante === "pri" ? "bg-rosa text-tinta shadow-[5px_5px_0_#e8242f]" : "border-2 border-white/30 text-off")}>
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
