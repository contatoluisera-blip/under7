"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { ReflexosDisco } from "@/components/reflexos-disco";
import { CONFIG_PADRAO, mural, type ConfigTelao, type Foto, type Modo } from "@/lib/mural";
import { Brilho, Escorrido, Explosao, Faixa, Fita, GloboDisco, LogoPremium, MarcaMini, SeloData, Spray } from "@/components/marca";

const TEMPO = 6500; // ms por destaque no telão ao vivo


export default function Telao() {
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [cfg, setCfg] = useState<ConfigTelao>(CONFIG_PADRAO);
  const [modoLocal, setModoLocal] = useState<Modo | null>(null);
  const [urlPais, setUrlPais] = useState("");
  const [ocioso, setOcioso] = useState(false);
  const ultimoComando = useRef<number | undefined>(undefined);

  const modo: Modo = modoLocal ?? cfg.modo;
  const ordenadas = useMemo(() => [...fotos].sort((a, b) => a.criadoEm - b.criadoEm), [fotos]);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("qr");
    setUrlPais(q && /^https:\/\//.test(q) ? q : `${location.origin}/premium`);
    const api = mural();
    const p1 = api.observarAprovadas(setFotos, (e) => console.error(e));
    const p2 = api.observarConfig((c) => {
      // comando vindo da equipe vence a tecla local
      if (c.comando !== ultimoComando.current) { ultimoComando.current = c.comando; setModoLocal(null); }
      setCfg(c);
    });
    return () => { p1(); p2(); };
  }, []);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const acordar = () => { setOcioso(false); clearTimeout(t); t = setTimeout(() => setOcioso(true), 3000); };
    const tecla = (e: KeyboardEvent) => {
      acordar();
      const k = e.key.toLowerCase();
      if (k === "f") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
      if (k === "1") setModoLocal("aovivo");
      if (k === "2") setModoLocal("final");
      if (k === "3") setModoLocal("pausa");
    };
    acordar();
    window.addEventListener("mousemove", acordar);
    window.addEventListener("keydown", tecla);
    return () => { window.removeEventListener("mousemove", acordar); window.removeEventListener("keydown", tecla); clearTimeout(t); };
  }, []);

  return (
    <main className={`fixed inset-0 overflow-hidden bg-tinta ${ocioso ? "cursor-none" : ""}`}>
      <AnimatePresence mode="wait">
        {modo === "aovivo" && <AoVivo key="v" fotos={ordenadas} cfg={cfg} url={urlPais} />}
        {modo === "final" && <Final key="f" fotos={ordenadas} cfg={cfg} />}
        {modo === "pausa" && <Pausa key="p" cfg={cfg} />}
      </AnimatePresence>
      <div className={`fixed bottom-3 right-3 z-50 rounded-xl bg-black/80 px-4 py-2 text-xs leading-6 text-off transition-opacity duration-500 ${ocioso ? "opacity-0" : "opacity-100"}`}>
        <Kbd>F</Kbd> tela cheia · <Kbd>1</Kbd> ao vivo <Kbd>2</Kbd> final <Kbd>3</Kbd> pausa
        <br />No final: <Kbd>espaço</Kbd> pausar · <Kbd>←</Kbd><Kbd>→</Kbd> voltar/avançar · <Kbd>R</Kbd> recomeçar
      </div>
    </main>
  );
}

/* ====================== AO VIVO ====================== */

function AoVivo({ fotos, cfg, url }: { fotos: Foto[]; cfg: ConfigTelao; url: string }) {
  const [destaque, setDestaque] = useState<Foto | null>(null);
  const vistos = useRef<Set<string> | null>(null);
  const fila = useRef<string[]>([]);
  const idx = useRef(0);
  const fotosRef = useRef(fotos);
  fotosRef.current = fotos;

  // fotos que chegam depois de abrir o telão entram na fila de destaque
  useEffect(() => {
    if (!vistos.current) { vistos.current = new Set(fotos.map((f) => f.id)); return; }
    for (const f of fotos) if (!vistos.current.has(f.id)) { vistos.current.add(f.id); fila.current.push(f.id); }
  }, [fotos]);

  const temFotos = fotos.length > 0;
  useEffect(() => {
    if (!temFotos) { setDestaque(null); return; }
    const proximo = () => {
      const l = fotosRef.current;
      if (!l.length) { setDestaque(null); return; }
      let f: Foto | undefined;
      while (fila.current.length && !f) { const id = fila.current.shift(); f = l.find((x) => x.id === id); }
      if (!f) { idx.current = (idx.current + 1) % l.length; f = l[idx.current]; }
      setDestaque(f);
    };
    const primeiro = setTimeout(proximo, 1800); // deixa o mosaico montar antes do primeiro destaque
    const t = setInterval(proximo, TEMPO);
    return () => { clearTimeout(primeiro); clearInterval(t); };
  }, [temFotos]);

  return (
    <motion.section className="absolute inset-0 grid grid-cols-[34vw_1fr]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .6 }}>
      <motion.aside initial={{ x: "-100%" }} animate={{ x: 0 }} transition={{ type: "spring", stiffness: 120, damping: 20 }}
        className="papel granulado relative flex flex-col gap-[2.4vh] overflow-hidden px-[3vw] pb-[4vh] pt-[6vh] text-tinta">
        <Spray className="absolute -left-[3vw] top-[46vh] w-[22vw] opacity-60" />
        <Escorrido variante={9} atraso={.5} className="absolute left-0 top-0 h-[30vh] w-[10vw]" />
        <Pendurado className="absolute right-[1.6vw] top-0 w-[10.5vw]" cabo="h-[56vh]" atraso={.9} />
        <LogoPremium atraso={.3} className="relative ml-[1.6vw] self-start text-[min(4.4vw,8vh)]" />
        <div className="relative mt-[1vh] flex items-center gap-[1.2vw]">
          <p className="flex-1 text-[min(1.6vw,3vh)] font-extrabold leading-tight">{cfg.chamada}</p>
          <SeloData atraso={1.2} className="w-[9.5vw] shrink-0 text-[min(1.35vw,2.5vh)]" />
        </div>
        <motion.div initial={{ scale: .6, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: -3, opacity: 1 }} transition={{ delay: .8, type: "spring", stiffness: 200, damping: 14 }}
          className="relative w-[min(16vw,32vh)] shrink-0 rounded-[1.4vw] bg-white p-[1vw] shadow-[1vw_1vw_0_#e8242f]">
          {url && <QRCodeSVG value={url} size={512} level="M" fgColor="#0a0a0b" className="h-auto w-full" />}
          <Explosao className="absolute -right-[2vw] -top-[2vw] w-[3.8vw]" />
          <Fita className="absolute -left-[1.4vw] -top-[.9vw] h-[1.8vw] w-[6vw] -rotate-[28deg]" />
        </motion.div>
        <p className="break-all text-[1.05vw] font-extrabold">{url.replace(/^https?:\/\//, "")}</p>
        <div className="mt-auto flex items-baseline gap-[.8vw]">
          <Contador valor={fotos.length} />
          <span className="text-[1.3vw] font-extrabold">{fotos.length === 1 ? "foto no telão" : "fotos no telão"}</span>
        </div>
      </motion.aside>

      <div className="relative overflow-hidden bg-palco">
        <Holofote />
        <div className="absolute inset-x-0 top-0 bottom-[5vh]"><Mosaico fotos={fotos} escurecer={!!destaque} /></div>
        <ReflexosDisco quantidade={90} className="z-[5] opacity-80 mix-blend-screen" />
        <AnimatePresence mode="wait">
          {destaque && <CartaoDestaque key={destaque.id} f={destaque} />}
        </AnimatePresence>
        {!fotos.length && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="absolute inset-0 grid place-content-center gap-[1vw] text-center">
            <p className="font-display text-[4.6vw] uppercase leading-none">Sua foto aparece aqui</p>
            <p className="text-[1.6vw] text-cinza">Aponte a câmera do celular para o QR Code</p>
          </motion.div>
        )}
        <Escorrido variante={12} atraso={1.2} cor="#f37f9c" className="absolute left-0 top-0 z-30 h-[34vh] w-[16vw]" />
        <Escorrido variante={15} atraso={1.6} cor="#f6f2ef" className="absolute right-[12vw] top-0 z-30 h-[18vh] w-[8vw] opacity-90" />
        <div className="absolute inset-x-0 bottom-0 z-20 -rotate-1 bg-rosa py-[.8vh] text-[1.8vw] text-tinta shadow-[0_-.5vw_1.2vw_rgba(0,0,0,.45)]">
          <Faixa texto="Under7 Premium" />
        </div>
      </div>
      {/* borda de papel rasgado do painel rosa, com sombra sobre o palco */}
      <div className="pointer-events-none absolute inset-y-0 left-[34vw] z-30 w-[1.6vw] -translate-x-[.3vw] drop-shadow-[.6vw_0_.7vw_rgba(0,0,0,.6)]">
        <div className="papel rasgado-vertical h-full w-full" />
      </div>
      <div className="vinheta granulado pointer-events-none absolute inset-0 z-40" />
    </motion.section>
  );
}

function CartaoDestaque({ f }: { f: Foto }) {
  return (
    <motion.div className="absolute inset-0 z-10 grid place-items-center pb-[5vh] [perspective:120vw]"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: .35 } }}>
      <div className="flex max-w-[92%] items-center gap-[2.6vw]">
        <motion.div initial={{ x: "60vw", rotate: 25, rotateY: -55, scale: .8 }} animate={{ x: 0, rotate: -3, rotateY: -10, scale: 1 }} exit={{ y: "-30vh", rotate: -14, rotateY: 30, opacity: 0 }}
          transition={{ type: "spring", stiffness: 110, damping: 16 }}
          className="recorte relative w-[min(24vw,52vh)] shrink-0 rounded-[1vw] p-[.7vw] pb-[3vw] shadow-[1.2vw_1.2vw_0_#e8242f]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.foto} alt="" className="aspect-[4/5] w-full rounded-[.5vw] object-cover" />
          <Fita className="absolute -top-[1vw] left-1/2 h-[2vw] w-[7vw] -translate-x-1/2 rotate-[4deg]" />
          <motion.div className="absolute -bottom-[1.6vw] -right-[1.6vw] w-[4.4vw]" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: .5, type: "spring", stiffness: 260, damping: 12 }}>
            <Explosao className="w-full" cor="#e8242f" pontas={9} />
          </motion.div>
        </motion.div>
        <motion.div className="grid max-w-[26vw] gap-[1vw]" initial="o" animate="v" variants={{ v: { transition: { staggerChildren: .12, delayChildren: .35 } } }}>
          <motion.p variants={entra} className="text-[1.5vw] font-extrabold text-rosa">{f.autor} veio assistir</motion.p>
          <motion.p variants={entra} className="font-display text-[3.6vw] uppercase leading-[.95] text-off [overflow-wrap:anywhere]">{f.para}</motion.p>
          {f.mensagem && <motion.p variants={entra} className="text-[1.9vw] font-black italic leading-tight text-off [overflow-wrap:anywhere]">“{f.mensagem}”</motion.p>}
        </motion.div>
      </div>
    </motion.div>
  );
}

const entra = { o: { opacity: 0, y: 24 }, v: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 20 } } } as const;

/* ====================== FINAL ====================== */

const DESTAQUE_MS = 6000; // tempo de cada grupo de recados em destaque
const PAUSA_MS = 2600;    // colagem inteira à vista entre um grupo e outro
const POR_GRUPO = 3;

function Final({ fotos, cfg }: { fotos: Foto[]; cfg: ConfigTelao }) {
  const [fase, setFase] = useState<"abre" | "colagem">("abre");
  const [rodada, setRodada] = useState(0); // R recomeça a abertura
  const [grupo, setGrupo] = useState(0);
  const [mostrando, setMostrando] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [espera, setEspera] = useState(0);

  // recados com mensagem primeiro: é o que as famílias mais querem ver
  const fila = useMemo(() => [...fotos.filter((f) => f.mensagem), ...fotos.filter((f) => !f.mensagem)], [fotos]);
  const totalGrupos = Math.max(1, Math.ceil(fila.length / POR_GRUPO));
  const destaques = fila.slice((grupo % totalGrupos) * POR_GRUPO, (grupo % totalGrupos) * POR_GRUPO + POR_GRUPO);

  useEffect(() => {
    setFase("abre"); setGrupo(0); setMostrando(false);
    const t = setTimeout(() => setFase("colagem"), 4800);
    return () => clearTimeout(t);
  }, [rodada]);

  // ciclo: colagem inteira → grupo em destaque → colagem inteira → próximo grupo.
  // Fotos chegando não reiniciam o relógio (lidas por ref), senão os destaques nunca apareceriam.
  const qtd = useRef({ fila: 0, grupos: 1 });
  qtd.current = { fila: fila.length, grupos: totalGrupos };
  useEffect(() => {
    if (fase !== "colagem" || pausado) return;
    const t = setTimeout(() => {
      if (!qtd.current.fila) { setEspera((x) => x + 1); return; } // ainda sem fotos: tenta de novo
      if (mostrando) { setMostrando(false); setGrupo((g) => (g + 1) % qtd.current.grupos); }
      else setMostrando(true);
    }, mostrando ? DESTAQUE_MS : grupo === 0 ? 4200 : PAUSA_MS);
    return () => clearTimeout(t);
  }, [fase, pausado, mostrando, grupo, espera]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === " ") { e.preventDefault(); setPausado((p) => !p); }
      if (k === "arrowright") { setGrupo((g) => (g + 1) % totalGrupos); setMostrando(true); }
      if (k === "arrowleft") { setGrupo((g) => (g - 1 + totalGrupos) % totalGrupos); setMostrando(true); }
      if (k === "r") setRodada((r) => r + 1);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [totalGrupos]);

  return (
    <motion.section className="absolute inset-0 overflow-hidden bg-tinta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <ReflexosDisco quantidade={110} />
      <Holofote />
      <Spray className="absolute -left-[6vw] bottom-[-8vh] w-[30vw] opacity-35" />
      <Spray className="absolute -right-[5vw] top-[10vh] w-[22vw] opacity-25" cor="#f37f9c" />

      <AnimatePresence>
        {fase === "abre" && (
          <motion.div key={`abre${rodada}`} className="absolute inset-0 grid place-items-center p-[4vw]" exit={{ opacity: 0, y: -60, transition: { duration: .6 } }}>
            <Abertura titulo={cfg.titulo} />
          </motion.div>
        )}
      </AnimatePresence>

      {fase === "colagem" && (
        <>
          <div className="absolute inset-x-[2vw] top-[3vh] bottom-[19vh]">
            <Colagem fotos={fotos} apagada={mostrando} />
          </div>
          <AnimatePresence mode="wait">
            {mostrando && destaques.length > 0 && (
              <motion.div key={`g${grupo}`} className="absolute inset-x-0 top-0 bottom-[17vh] z-20 flex items-center justify-center gap-[3vw] [perspective:120vw]"
                exit={{ opacity: 0, transition: { duration: .45 } }}>
                {destaques.map((f, k) => <CartaoRecado key={f.id} f={f} k={k} total={destaques.length} />)}
              </motion.div>
            )}
          </AnimatePresence>
          <Dedicatoria cfg={cfg} />
        </>
      )}

      <Escorrido variante={18} atraso={.4} cor="#f37f9c" className="pointer-events-none absolute left-[3vw] top-0 z-30 h-[26vh] w-[14vw]" />
      <Escorrido variante={21} atraso={.8} cor="#f6f2ef" className="pointer-events-none absolute right-[6vw] top-0 z-30 h-[18vh] w-[9vw] opacity-90" />
      <div className="vinheta granulado pointer-events-none absolute inset-0 z-40" />
      {pausado && <p className="absolute left-[2vw] top-[2vw] z-50 rounded-full bg-rosa px-4 py-1 text-sm font-extrabold text-tinta">Pausado</p>}
    </motion.section>
  );
}

function Abertura({ titulo }: { titulo: string }) {
  const palavras = ["Para", "quem"];
  return (
    <div className="mt-[16vh] text-center">
      <div className="absolute inset-x-0 top-0 flex justify-center">
        <Pendurado className="w-[min(10vw,19vh)]" cabo="h-[3vh]" atraso={.2} />
      </div>
      <motion.p initial={{ opacity: 0, letterSpacing: ".6em" }} animate={{ opacity: 1, letterSpacing: ".08em" }} transition={{ duration: 1.2 }} className="text-[1.8vw] font-extrabold uppercase text-rosa">
        {titulo}
      </motion.p>
      <h2 className="mt-[1vw] font-display text-[9.5vw] uppercase leading-[.88]">
        {palavras.map((p, k) => (
          <span key={p} className="inline-block overflow-hidden align-bottom">
            <motion.span className="inline-block pr-[2vw]" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ delay: .4 + k * .15, type: "spring", stiffness: 160, damping: 20 }}>{p}</motion.span>
          </span>
        ))}
        <motion.span className="inline-block font-marcador normal-case text-rosa"
          initial={{ scale: 2.4, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: -3 }} transition={{ delay: .9, type: "spring", stiffness: 180, damping: 12 }}>dançou</motion.span>
        <br />
        <span className="inline-block overflow-hidden align-bottom">
          <motion.span className="inline-block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ delay: 1.2, type: "spring", stiffness: 160, damping: 20 }}>hoje</motion.span>
        </span>
      </h2>
    </div>
  );
}

/** Número estável entre 0 e 1 a partir do id da foto (para posição e inclinação não mudarem a cada quadro). */
function acaso(id: string, sal: number) {
  let h = 2166136261 ^ sal;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

/**
 * Todas as fotos aprovadas como recortes de papel espalhados: grade desencontrada (como tijolos),
 * cada foto com deslocamento, inclinação e camada próprios, fita e adesivos aqui e ali.
 * Fotos grandes o bastante mostram "Para fulano" e o recado embaixo.
 */
function Colagem({ fotos, apagada }: { fotos: Foto[]; apagada: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const medir = () => setArea({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pecas = useMemo(() => {
    const n = fotos.length, { w: W, h: H } = area;
    if (!n || !W || !H) return [];
    const PROP = 1.42; // altura/largura do recorte com a legenda
    let melhor = { cols: 1, rows: 1, t: 0 };
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const t = Math.min(W / cols, H / rows / PROP);
      if (t > melhor.t) melhor = { cols, rows, t };
    }
    const { cols, rows } = melhor;
    const cw = W / cols, ch = H / rows;
    const larg = Math.min(melhor.t * (n < 6 ? .82 : 1.06), 380);
    const atrasoBase = Math.min(.05, 3.2 / n);
    return fotos.map((f, k) => {
      const r = Math.floor(k / cols), c = k % cols;
      const naLinha = r === rows - 1 ? n - r * cols : cols;
      const sobra = (cols - naLinha) * cw / 2;
      const desencontro = n > 6 && r % 2 ? cw * .18 : 0;
      const x = sobra + c * cw + cw / 2 + desencontro + (acaso(f.id, 1) - .5) * cw * .22;
      const y = r * ch + ch / 2 + (acaso(f.id, 2) - .5) * ch * .18;
      return {
        f, x, y, larg,
        giro: (acaso(f.id, 3) - .5) * 12,
        camada: Math.floor(acaso(f.id, 4) * 50),
        fita: acaso(f.id, 5) < .28,
        adesivo: acaso(f.id, 6) < .12 ? (acaso(f.id, 7) < .5 ? "explosao" : "brilho") : null,
        atraso: k * atrasoBase,
      };
    });
  }, [fotos, area]);

  return (
    <div ref={ref} className={`absolute inset-0 transition-[filter] duration-700 ${apagada ? "brightness-[.38] saturate-[.75] blur-[1.5px]" : ""}`}>
      {pecas.map((p) => {
        const legenda = p.larg >= 110, recado = p.larg >= 170 && p.f.mensagem;
        return (
          <motion.div key={p.f.id} className="absolute" style={{ zIndex: p.camada, x: "-50%", y: "-50%" }}
            initial={{ opacity: 0, scale: 1.8, rotate: p.giro + 25, left: p.x, top: p.y, width: p.larg }}
            animate={{ opacity: 1, scale: 1, rotate: p.giro, left: p.x, top: p.y, width: p.larg }}
            transition={{ delay: p.atraso, type: "spring", stiffness: 160, damping: 17, left: { duration: .8 }, top: { duration: .8 }, width: { duration: .8 } }}>
            <div className="recorte relative rounded-[3px] p-[5%] pb-[4%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.f.foto} alt="" className="aspect-[4/5] w-full rounded-[2px] object-cover" />
              {legenda ? (
                <div className="pt-[5%] text-tinta" style={{ fontSize: Math.max(10, p.larg * .085) }}>
                  <p className="truncate font-marcador leading-tight">Para {p.f.para}</p>
                  {recado && <p className="line-clamp-2 font-sans text-[.72em] font-bold italic leading-snug text-tinta/80">“{p.f.mensagem}”</p>}
                </div>
              ) : <div className="h-[9%]" />}
              {p.fita && <Fita className="absolute -top-[6%] left-1/2 h-[12%] w-[46%] -translate-x-1/2 rotate-[-5deg]" />}
              {p.adesivo === "explosao" && <Explosao className="absolute -bottom-[8%] -right-[8%] w-[28%]" cor="#e8242f" pontas={9} />}
              {p.adesivo === "brilho" && <Brilho className="absolute -left-[8%] -top-[8%] w-[22%]" />}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

/** Recado em destaque: foto grande com "Para quem" e a mensagem em evidência. */
function CartaoRecado({ f, k, total }: { f: Foto; k: number; total: number }) {
  const giros = [-4, 2.5, -1.5];
  const largura = total === 1 ? "w-[min(26vw,52vh)]" : "w-[min(22vw,44vh)]";
  return (
    <motion.div className={`recorte relative shrink-0 rounded-[.6vw] p-[.8vw] pb-[1.2vw] shadow-[1vw_1vw_0_#e8242f] ${largura}`}
      initial={{ opacity: 0, y: 80, scale: .7, rotateY: -40, rotate: giros[k] - 10 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0, rotate: giros[k] }}
      exit={{ opacity: 0, y: -40, scale: .9 }}
      transition={{ delay: k * .14, type: "spring", stiffness: 130, damping: 16 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={f.foto} alt="" className="aspect-[4/5] w-full rounded-[.3vw] object-cover" />
      <div className="grid gap-[.4vw] pt-[.9vw] text-tinta">
        <p className="font-marcador text-[1.9vw] leading-none [overflow-wrap:anywhere]">Para {f.para}</p>
        {f.mensagem && <p className="text-[1.25vw] font-black italic leading-snug [overflow-wrap:anywhere]">“{f.mensagem}”</p>}
        <p className="text-[.95vw] font-extrabold text-vermelho">— {f.autor}</p>
      </div>
      <Fita className="absolute -top-[1vw] left-[30%] h-[1.8vw] w-[7vw] rotate-[-4deg]" />
      {k === 1 && <Explosao className="absolute -right-[2vw] -top-[2vw] w-[4.5vw]" cor="#f37f9c" pontas={9} />}
    </motion.div>
  );
}

/** Faixa preta rasgada com a logo, a dedicatória e a assinatura. */
function Dedicatoria({ cfg }: { cfg: ConfigTelao }) {
  const palavras = cfg.dedicatoria.split(" ");
  return (
    <motion.div className="absolute inset-x-[-1vw] bottom-[2.5vh] z-30 -rotate-1 drop-shadow-[0_.8vw_1.2vw_rgba(0,0,0,.6)]"
      initial={{ y: "120%" }} animate={{ y: 0 }} transition={{ delay: .6, type: "spring", stiffness: 90, damping: 16 }}>
      <div className="rasgado granulado flex items-center gap-[2.4vw] bg-tinta px-[4vw] py-[2.2vh]">
        <MarcaMini className="shrink-0 text-[1.6vw]" />
        <p className="flex-1 text-[1.45vw] font-bold italic leading-snug text-off">
          {palavras.map((p, k) => (
            <motion.span key={k} className="inline-block pr-[.35vw]" initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 1.2 + k * .06, duration: .45 }}>{p}</motion.span>
          ))}
        </p>
        <p className="shrink-0 -rotate-3 font-marcador text-[1.5vw] text-rosa">{cfg.assinatura}</p>
      </div>
    </motion.div>
  );
}

/* ====================== PAUSA ====================== */

function Pausa({ cfg }: { cfg: ConfigTelao }) {
  return (
    <motion.section className="papel granulado absolute inset-0 grid place-items-center overflow-hidden text-tinta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Escorrido variante={24} atraso={.3} className="absolute left-0 top-0 h-[55vh] w-[22vw]" />
      <div className="absolute -right-[11vw] -top-[4vh] w-[34vw] animate-flutuar"><GloboDisco className="w-full drop-shadow-[0_2vw_3vw_rgba(0,0,0,.35)]" /></div>
      <Brilho className="absolute left-[30%] top-[14%] w-[2vw]" />
      <Brilho className="absolute right-[34%] bottom-[24%] w-[1.6vw]" atraso={1} cor="#e8242f" />
      <div className="relative flex flex-col items-start gap-[3vh]">
        <LogoPremium atraso={.2} className="text-[11vw]" />
        <SeloData atraso={1} className="ml-[4vw] w-[18vw] text-[2.6vw]" />
      </div>
      <div className="absolute inset-x-0 bottom-[6vh] -rotate-2 bg-tinta py-[1vh] text-[2.4vw] text-off"><Faixa texto="Under7 Premium" /></div>
    </motion.section>
  );
}

/* ====================== peças ====================== */

/** Mosaico que ocupa a área inteira com fotos 4:5; cada foto nova entra girando. */
function Mosaico({ fotos, escurecer, cascata }: { fotos: Foto[]; escurecer?: boolean; cascata?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState({ cols: 1, w: 0 });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const medir = () => {
      const n = Math.max(fotos.length, 1), W = el.clientWidth - 24, H = el.clientHeight - 24, gap = 8;
      let melhor = { cols: 1, w: 0 };
      for (let cols = 1; cols <= n; cols++) {
        const rows = Math.ceil(n / cols);
        const w = Math.min((W - gap * (cols - 1)) / cols, ((H - gap * (rows - 1)) / rows) * 0.8);
        if (w > melhor.w) melhor = { cols, w };
      }
      setGrid({ cols: melhor.cols, w: Math.floor(melhor.w) });
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fotos.length]);

  return (
    <div ref={ref} className={`absolute inset-0 grid content-center justify-center gap-2 p-3 transition-[filter] duration-700 ${escurecer ? "brightness-[.32] saturate-[.8]" : ""}`}
      style={{ gridTemplateColumns: `repeat(${grid.cols}, ${grid.w}px)`, gridAutoRows: `${Math.floor(grid.w * 1.25)}px` }}>
      {grid.w > 0 && fotos.map((f, k) => (
        <motion.div key={f.id} layout className="overflow-hidden rounded-[.3vw] bg-off p-[3px] shadow-[0_.4vw_.8vw_rgba(0,0,0,.5)]"
          initial={{ opacity: 0, scale: .4, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: giro(f.id) }}
          transition={{ type: "spring", stiffness: 140, damping: 16, delay: cascata ? k * .03 : 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.foto} alt="" className="h-full w-full object-cover" />
        </motion.div>
      ))}
    </div>
  );
}

/** Inclinação fixa por foto (de -2.5° a 2.5°), para o mosaico parecer fotos coladas à mão. */
function giro(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return ((Math.abs(h) % 50) - 25) / 10;
}

function Holofote() {
  return (
    <motion.div aria-hidden className="pointer-events-none absolute inset-0"
      animate={{ background: [
        "radial-gradient(60% 70% at 30% 20%, rgba(243,127,156,.2), transparent 70%)",
        "radial-gradient(60% 70% at 70% 30%, rgba(243,127,156,.2), transparent 70%)",
        "radial-gradient(60% 70% at 30% 20%, rgba(243,127,156,.2), transparent 70%)",
      ] }}
      transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />
  );
}

function Contador({ valor }: { valor: number }) {
  const mv = useMotionValue(valor);
  const txt = useTransform(mv, (v) => Math.round(v).toString());
  useEffect(() => { const c = animate(mv, valor, { duration: .8 }); return c.stop; }, [valor, mv]);
  return (
    <motion.b key={valor} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="font-display text-[min(5vw,9vh)] font-normal leading-none">
      <motion.span>{txt}</motion.span>
    </motion.b>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="mx-0.5 inline-block min-w-6 rounded-md bg-white/15 px-1.5 text-center font-sans text-[11px] font-bold">{children}</kbd>;
}

/** Globo 3D pendurado por um cabo: desce do teto com mola e balança devagar. */
function Pendurado({ className, cabo, atraso = 0 }: { className?: string; cabo: string; atraso?: number }) {
  return (
    <motion.div className={className} initial={{ y: "-70vh" }} animate={{ y: 0 }} transition={{ delay: atraso, type: "spring", stiffness: 60, damping: 11 }}>
      <motion.div className="flex flex-col items-center" style={{ transformOrigin: "50% 0%" }}
        animate={{ rotate: [-2.5, 2.5, -2.5] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}>
        <div className={`w-[2px] bg-gradient-to-b from-[#55535a] to-[#bdbdc4] ${cabo}`} />
        <div className="-mt-[.2vw] h-[.9vw] w-[1.4vw] rounded-sm bg-gradient-to-b from-[#d6d6dc] to-[#6e6d74]" />
        <GloboDisco className="-mt-[.5vw] w-full drop-shadow-[0_1.4vw_2vw_rgba(0,0,0,.45)]" />
      </motion.div>
    </motion.div>
  );
}
