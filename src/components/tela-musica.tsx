"use client";

import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { MUSICA } from "@/lib/musica";
import { ReflexosDisco } from "@/components/reflexos-disco";
import { Brilho, Escorrido, Explosao, Faixa, Fita, MarcaMini, Spray } from "@/components/marca";

// cores tiradas da capa do single (amarelo, laranja e o azul do spray)
const AMARELO = "#f2c230", LARANJA = "#f47a2a", AZUL = "#3bb3b0";

/**
 * Tela de divulgação do lançamento musical do Under7: capa com um vinil girando, título grande
 * e QR direto para o Spotify. Usada no telão (modo "Música") e na rota /premium/musica.
 */
export function TelaMusica() {
  const palavras = MUSICA.titulo.split(" ");
  return (
    <motion.section className="absolute inset-0 overflow-hidden bg-tinta text-off" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .5 }}>
      {/* palco: luz amarela vindo de cima e reflexos de globo na parede */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0"
        animate={{ background: [
          `radial-gradient(55% 65% at 28% 30%, ${AMARELO}33, transparent 70%)`,
          `radial-gradient(55% 65% at 40% 40%, ${LARANJA}33, transparent 70%)`,
          `radial-gradient(55% 65% at 28% 30%, ${AMARELO}33, transparent 70%)`,
        ] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} />
      <ReflexosDisco quantidade={60} velocidade={.7} className="opacity-60 mix-blend-screen" />
      <Escorrido variante={40} atraso={.4} cor={AMARELO} className="absolute left-[3vw] top-0 h-[30vh] w-[12vw]" />
      <Escorrido variante={43} atraso={.8} cor={LARANJA} className="absolute right-[30vw] top-0 h-[18vh] w-[7vw] opacity-90" />
      <Spray className="absolute -right-[4vw] bottom-[18vh] w-[22vw] opacity-40" />
      <Brilho className="absolute left-[46%] top-[12%] w-[1.8vw]" cor={AMARELO} />
      <Brilho className="absolute left-[6%] bottom-[28%] w-[1.4vw]" atraso={1.1} cor={AZUL} />

      <div className="absolute inset-0 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-[4vw] px-[5vw] pb-[11vh] pt-[5vh]">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-[2.5vw]">
          {/* capa com o vinil saindo por trás e girando */}
          <div className="relative mr-[min(7vw,12.5vh)] h-[min(24vw,44vh)] w-[min(24vw,44vh)]">
            <motion.div className="absolute inset-y-[4%] left-[4%] aspect-square rounded-full shadow-[0_2vw_3vw_rgba(0,0,0,.6)]"
              style={{ background: "repeating-radial-gradient(circle at 50% 50%, #151315 0 2px, #222 2px 4px)" }}
              initial={{ x: 0 }} animate={{ x: "28%" }} transition={{ delay: 1, type: "spring", stiffness: 60, damping: 14 }}>
              <motion.div className="absolute inset-0 rounded-full" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 3.2, ease: "linear" }}
                style={{ background: "conic-gradient(from 0deg, transparent 0 20%, rgba(255,255,255,.14) 25%, transparent 30% 70%, rgba(255,255,255,.1) 75%, transparent 80%)" }}>
                <div className="absolute inset-[33%] rounded-full bg-cover bg-center ring-[.4vw] ring-black/60" style={{ backgroundImage: `url(${MUSICA.capa})` }} />
                <div className="absolute inset-[48.5%] rounded-full bg-tinta" />
              </motion.div>
            </motion.div>
            <motion.div className="relative h-full w-full" initial={{ scale: .6, rotate: -14, opacity: 0 }} animate={{ scale: 1, rotate: -4, opacity: 1 }}
              transition={{ delay: .3, type: "spring", stiffness: 140, damping: 14 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={MUSICA.capa} alt={`Capa de ${MUSICA.titulo}`} className="h-full w-full rounded-[.4vw] object-cover shadow-[1.2vw_1.2vw_0_rgba(0,0,0,.55)]" />
              <Fita className="absolute -top-[1.2vw] left-[30%] h-[2.2vw] w-[8vw] -rotate-[6deg]" />
              <motion.div className="absolute -left-[3vw] -top-[3vw] w-[8vw]" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: -12 }} transition={{ delay: 1.3, type: "spring", stiffness: 220, damping: 11 }}>
                <Explosao className="w-full" cor="#e8242f" pontas={11} />
                <span className="absolute inset-0 grid place-items-center font-display text-[1.25vw] uppercase leading-none text-off">Novo!</span>
              </motion.div>
            </motion.div>
          </div>

          <div className="grid content-center gap-[2.4vh]">
            <motion.p className="flex items-center gap-[.8vw] text-[min(1.5vw,2.6vh)] font-extrabold uppercase tracking-[.2em]" style={{ color: AMARELO }}
              initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .6 }}>
              <MarcaMini className="text-[min(1.6vw,2.8vh)]" /> lança
            </motion.p>
            <h1 className="font-display text-[min(5.6vw,11vh)] uppercase leading-[.88]">
              {palavras.map((p, k) => (
                <motion.span key={p + k} className="block" style={k ? { color: AMARELO, textShadow: `.35vw .35vw 0 ${LARANJA}` } : undefined}
                  initial={{ y: "60%", opacity: 0, rotate: 4 }} animate={{ y: 0, opacity: 1, rotate: k ? -2 : 0 }}
                  transition={{ delay: .8 + k * .16, type: "spring", stiffness: 130, damping: 15 }}>{p}</motion.span>
              ))}
            </h1>
            <motion.p className="text-[min(1.9vw,3.4vh)] font-extrabold leading-snug" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
              {MUSICA.tipo} novo do {MUSICA.artista}.<br />
              <span className="text-off/70">Aponte a câmera e ouça agora no Spotify.</span>
            </motion.p>
          </div>
        </div>

        <motion.div className="relative grid justify-items-center gap-[2vh]" initial={{ scale: .5, rotate: 12, opacity: 0 }} animate={{ scale: 1, rotate: 3, opacity: 1 }}
          transition={{ delay: 1.1, type: "spring", stiffness: 170, damping: 13 }}>
          <div className="relative w-[min(22vw,42vh)] rounded-[1.4vw] bg-white p-[1.2vw]" style={{ boxShadow: `1.1vw 1.1vw 0 ${AMARELO}` }}>
            <QRCodeSVG value={MUSICA.link} size={640} level="M" fgColor="#0a0a0b" className="h-auto w-full" />
            <Fita className="absolute -right-[1.6vw] -top-[1vw] h-[2vw] w-[6.5vw] rotate-[28deg]" />
          </div>
          <p className="flex items-center gap-[.6vw] text-[min(1.5vw,2.6vh)] font-extrabold">
            <span className="grid size-[1.9em] place-items-center rounded-full bg-[#1ed760] text-tinta">
              <svg viewBox="0 0 24 24" className="size-[1.1em]" aria-hidden><path fill="none" d="M5 9.5c4.5-1.4 9.6-1 13.5 1.2M6 13c3.7-1 7.8-.7 11 1.1M7 16.3c2.9-.7 5.8-.5 8.4.9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </span>
            Ouça no Spotify
          </p>
        </motion.div>
      </div>

      <div className="absolute inset-x-0 bottom-[3vh] -rotate-1 py-[1vh] text-[2vw] text-tinta" style={{ background: AMARELO }}>
        <Faixa texto={`${MUSICA.titulo} · ${MUSICA.artista} · Ouça no Spotify`} />
      </div>
      <div className="vinheta granulado pointer-events-none absolute inset-0" />
    </motion.section>
  );
}
