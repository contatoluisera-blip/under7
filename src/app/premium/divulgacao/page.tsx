"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { CONFIG_PADRAO, mural, type ConfigTelao } from "@/lib/mural";
import { Brilho, Escorrido, Explosao, Faixa, Fita, GloboDisco, LogoPremium, SeloData, Spray } from "@/components/marca";

/**
 * Tela de divulgação das fotos oficiais (tirada pela equipe de fotografia), exibida no telão
 * num momento à parte da interação das selfies. O QR leva para /premium/fotos, onde cada sessão
 * tem o seu link (que a equipe pode preencher depois do espetáculo).
 */
export default function Divulgacao() {
  const [cfg, setCfg] = useState<ConfigTelao>(CONFIG_PADRAO);
  const [url, setUrl] = useState("");
  const [ocioso, setOcioso] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("qr");
    setUrl(q && /^https:\/\//.test(q) ? q : `${location.origin}/premium/fotos`);
    return mural().observarConfig(setCfg);
  }, []);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const acordar = () => { setOcioso(false); clearTimeout(t); t = setTimeout(() => setOcioso(true), 3000); };
    const tecla = (e: KeyboardEvent) => {
      acordar();
      if (e.key.toLowerCase() === "f") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
    };
    acordar();
    window.addEventListener("mousemove", acordar);
    window.addEventListener("keydown", tecla);
    return () => { window.removeEventListener("mousemove", acordar); window.removeEventListener("keydown", tecla); clearTimeout(t); };
  }, []);

  const titulo = ["Fotos", "oficiais"];

  return (
    <main className={`papel granulado fixed inset-0 overflow-hidden text-tinta ${ocioso ? "cursor-none" : ""}`}>
      <Escorrido variante={30} atraso={.4} className="absolute left-0 top-0 h-[42vh] w-[16vw]" />
      <Escorrido variante={33} atraso={.9} cor="#f6f2ef" className="absolute left-[44vw] top-0 h-[20vh] w-[9vw] opacity-90" />
      <Spray className="absolute -left-[4vw] bottom-[14vh] w-[24vw] opacity-50" />
      <Brilho className="absolute left-[38%] top-[16%] w-[2vw]" />
      <Brilho className="absolute left-[8%] bottom-[30%] w-[1.5vw]" atraso={1.2} cor="#e8242f" />

      {/* globo pendurado sobre o QR */}
      <motion.div className="absolute left-[46vw] top-0 z-10 w-[8.5vw]" initial={{ y: "-70vh" }} animate={{ y: 0 }} transition={{ delay: .6, type: "spring", stiffness: 60, damping: 11 }}>
        <motion.div className="flex flex-col items-center" style={{ transformOrigin: "50% 0%" }} animate={{ rotate: [-2.5, 2.5, -2.5] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}>
          <div className="h-[34vh] w-[2px] bg-gradient-to-b from-[#55535a] to-[#bdbdc4]" />
          <div className="-mt-[.2vw] h-[.9vw] w-[1.4vw] rounded-sm bg-gradient-to-b from-[#d6d6dc] to-[#6e6d74]" />
          <GloboDisco className="-mt-[.5vw] w-full drop-shadow-[0_1.4vw_2vw_rgba(0,0,0,.45)]" />
        </motion.div>
      </motion.div>

      <div className="absolute inset-0 grid grid-cols-[1.15fr_1fr] items-center gap-[4vw] px-[6vw] pb-[10vh] pt-[6vh]">
        <div className="relative grid content-center gap-[3.2vh]">
          <LogoPremium atraso={.2} className="justify-self-start text-[min(3.6vw,7vh)]" />
          <h1 className="font-display text-[min(10vw,19vh)] uppercase leading-[.86]">
            {titulo.map((p, k) => (
              <motion.span key={p} className={`block ${k ? "text-off [text-shadow:.35vw_.35vw_0_#e8242f]" : ""}`}
                initial={{ x: "-40vw", rotate: -6, opacity: 0 }} animate={{ x: 0, rotate: k ? -2 : 0, opacity: 1 }}
                transition={{ delay: .5 + k * .18, type: "spring", stiffness: 120, damping: 16 }}>{p}</motion.span>
            ))}
          </h1>
          <motion.p className="max-w-[40vw] text-[min(1.9vw,3.6vh)] font-extrabold leading-snug"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
            {cfg.chamadaFotos}
          </motion.p>
          {cfg.sessoes.length > 1 && (
            <motion.ul className="flex flex-wrap gap-[.8vw]" initial="o" animate="v" variants={{ v: { transition: { staggerChildren: .1, delayChildren: 1.4 } } }}>
              {cfg.sessoes.map((s, k) => (
                <motion.li key={s.id} variants={{ o: { opacity: 0, scale: .6 }, v: { opacity: 1, scale: 1 } }}
                  className="rounded-full bg-tinta px-[1.2vw] py-[.6vh] text-[min(1.3vw,2.4vh)] font-extrabold text-off" style={{ rotate: `${(k % 2 ? 1 : -1) * 2}deg` }}>
                  {s.nome}
                </motion.li>
              ))}
            </motion.ul>
          )}
        </div>

        <div className="relative grid justify-items-center gap-[2.4vh] pt-[8vh]">
          <motion.div initial={{ scale: .5, rotate: 14, opacity: 0 }} animate={{ scale: 1, rotate: 3, opacity: 1 }} transition={{ delay: .9, type: "spring", stiffness: 180, damping: 13 }}
            className="relative w-[min(30vw,52vh)] rounded-[1.6vw] bg-white p-[1.4vw] shadow-[1.3vw_1.3vw_0_#e8242f]">
            {url && <QRCodeSVG value={url} size={640} level="M" fgColor="#0a0a0b" className="h-auto w-full" />}
            <Explosao className="absolute -left-[2.6vw] -top-[2.6vw] w-[5vw]" />
            <Fita className="absolute -right-[2vw] -top-[1vw] h-[2.2vw] w-[7vw] rotate-[30deg]" />
            <SeloData atraso={1.5} className="absolute -bottom-[4vw] -right-[5vw] w-[10vw] text-[1.4vw]" />
          </motion.div>
          <p className="mt-[2vh] text-center text-[min(1.4vw,2.6vh)] font-extrabold">{url.replace(/^https?:\/\//, "")}</p>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-[3vh] -rotate-1 bg-tinta py-[1vh] text-[2vw] text-off"><Faixa texto="Fotos oficiais · Under7 Premium" /></div>
      <div className="vinheta pointer-events-none absolute inset-0" />
      <p className={`fixed bottom-3 right-3 z-50 rounded-xl bg-black/80 px-4 py-2 text-xs text-off transition-opacity duration-500 ${ocioso ? "opacity-0" : ""}`}>
        <kbd className="rounded-md bg-white/15 px-1.5 font-bold">F</kbd> tela cheia
      </p>
    </main>
  );
}
