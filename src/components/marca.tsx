"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";

/**
 * Letreiro "UNDER7 PREMIUM": caixa preta rasgada e inclinada, letras prata cromadas com reflexo,
 * explosões rosa nos cantos. O tamanho vem do font-size do className (tudo em em).
 * Quando a logo oficial chegar, troque o miolo por <img>.
 */
export function LogoPremium({ className, atraso = 0, linha1 = "UNDER7", linha2 = "PREMIUM" }: { className?: string; atraso?: number; linha1?: string; linha2?: string }) {
  return (
    <motion.div
      className={clsx("relative inline-block", className)}
      initial={{ scale: .3, rotate: -24, opacity: 0 }}
      animate={{ scale: 1, rotate: -5, opacity: 1 }}
      transition={{ delay: atraso, type: "spring", stiffness: 170, damping: 13 }}
      role="img"
      aria-label={`${linha1} ${linha2}`}
    >
      <div className="rasgado granulado relative bg-tinta px-[.32em] pb-[.28em] pt-[.22em]">
        <div className="flex font-letreiro leading-[.95]" aria-hidden>
          {linha1.split("").map((l, i) => (
            <motion.span key={i} className="cromado cromado-anima inline-block" style={{ animationDelay: `${i * .08}s` }}
              initial={{ y: "-60%", opacity: 0, rotate: -12 }} animate={{ y: 0, opacity: 1, rotate: 0 }}
              transition={{ delay: atraso + .25 + i * .06, type: "spring", stiffness: 300, damping: 16 }}>
              {l}
            </motion.span>
          ))}
        </div>
        <motion.div aria-hidden className="cromado cromado-anima mt-[.06em] pl-[.2em] text-center font-letreiro text-[.4em] tracking-[.5em]"
          initial={{ opacity: 0, letterSpacing: "1.2em" }} animate={{ opacity: 1, letterSpacing: ".5em" }} transition={{ delay: atraso + .7, duration: .8 }}>
          {linha2}
        </motion.div>
      </div>
      <motion.div className="absolute -left-[.42em] top-[.18em] w-[.78em]" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: atraso + .9, type: "spring", stiffness: 260, damping: 12 }}>
        <Explosao className="w-full" />
      </motion.div>
      <motion.div className="absolute -right-[.36em] -top-[.3em] w-[.68em]" initial={{ scale: 0, rotate: 90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: atraso + 1, type: "spring", stiffness: 260, damping: 12 }}>
        <Explosao className="w-full" pontas={8} />
      </motion.div>
    </motion.div>
  );
}

/** Explosão pontuda (as estrelas rosa da arte). */
export function Explosao({ className, cor = "#f37f9c", pontas = 10, contorno = "#0d0c0e" }: { className?: string; cor?: string; pontas?: number; contorno?: string }) {
  const pts = Array.from({ length: pontas * 2 }, (_, i) => {
    const r = i % 2 ? 18 : 48, a = (i / (pontas * 2)) * Math.PI * 2 - Math.PI / 2;
    return `${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <polygon points={pts} fill={cor} stroke={contorno} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Selo vermelho da data, com bordas serrilhadas. */
export function SeloData({ className, atraso = 0 }: { className?: string; atraso?: number }) {
  const pts = Array.from({ length: 44 }, (_, i) => {
    const r = i % 2 ? 44 : 50, a = (i / 44) * Math.PI * 2;
    return `${(100 + Math.cos(a) * r * 1.9).toFixed(2)},${(70 + Math.sin(a) * r * 1.25).toFixed(2)}`;
  }).join(" ");
  return (
    <motion.div className={clsx("relative inline-block", className)} initial={{ scale: 0, rotate: 20 }} animate={{ scale: 1, rotate: -4 }}
      transition={{ delay: atraso, type: "spring", stiffness: 220, damping: 12 }} aria-label="5 de dezembro de 2026, SEST SENAT DF">
      <svg viewBox="0 0 200 140" className="block w-full" aria-hidden>
        <polygon points={pts} fill="#e8242f" />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center font-marcador leading-[.95] text-tinta" aria-hidden>
        <span className="text-[1em]">05 DEZ</span>
        <span className="text-[.66em]">SEST</span>
        <span className="text-[.66em]">SENAT DF</span>
      </div>
      <span aria-hidden className="absolute -right-[6%] bottom-[2%] -rotate-12 font-pincel text-[.85em] text-off drop-shadow-[1px_1px_0_#0d0c0e]">2026</span>
    </motion.div>
  );
}

/** Globo espelhado: os ladrilhos correm de lado, parecendo girar; brilhos piscam por cima. */
export function GloboDisco({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const tons = ["#f4f4f6", "#b9b9c0", "#76767e", "#4d4d54", "#dedee4", "#9a9aa2"];
  const T = 9, linhas = 23, colunas = 46;
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <defs>
        <clipPath id={`c${id}`}><circle cx="100" cy="100" r="94" /></clipPath>
        <radialGradient id={`s${id}`} cx="34%" cy="28%" r="80%">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".35" stopColor="#fff" stopOpacity="0" />
          <stop offset=".75" stopColor="#000" stopOpacity=".35" />
          <stop offset="1" stopColor="#000" stopOpacity=".8" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="94" fill="#2b2a2f" />
      <g clipPath={`url(#c${id})`}>
        <motion.g animate={{ x: [0, -T * 2] }} transition={{ repeat: Infinity, duration: 1.6, ease: "linear" }}>
          {Array.from({ length: linhas }, (_, r) =>
            Array.from({ length: colunas }, (_, c) => (
              <rect key={`${r}-${c}`} x={c * T - 4} y={r * T - 4} width={T - 1.6} height={T - 1.6} rx="1.5" fill={tons[(r * 7 + c * 5 + ((r * c) % 3)) % tons.length]} />
            )),
          )}
        </motion.g>
      </g>
      <circle cx="100" cy="100" r="94" fill={`url(#s${id})`} />
      {[[60, 52, 0], [128, 40, .8], [146, 118, 1.6], [78, 132, 2.2]].map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M0-14 3-3 14 0 3 3 0 14-3 3-14 0-3-3Z" fill="#fff" className="animate-brilhar" style={{ animationDelay: `${d}s`, transformOrigin: "center", transformBox: "fill-box" }} />
        </g>
      ))}
    </svg>
  );
}

/** Brilho de 4 pontas piscando. */
export function Brilho({ className, atraso = 0, cor = "#ffffff" }: { className?: string; atraso?: number; cor?: string }) {
  return (
    <svg viewBox="-16 -16 32 32" className={clsx("animate-brilhar", className)} style={{ animationDelay: `${atraso}s` }} aria-hidden>
      <path d="M0-15 3.2-3.2 15 0 3.2 3.2 0 15-3.2 3.2-15 0-3.2-3.2Z" fill={cor} />
    </svg>
  );
}

/** Tinta preta escorrendo do topo. */
export function Escorrido({ className, atraso = 0 }: { className?: string; atraso?: number }) {
  const gotas = [[8, 120], [22, 60], [34, 190], [47, 90], [60, 150], [74, 70], [86, 210]];
  return (
    <svg viewBox="0 0 100 240" preserveAspectRatio="none" className={className} aria-hidden>
      <path d="M0 0h100v18c-8 6-14-2-22 4s-14 0-22 5-16-3-24 2S16 24 0 28Z" fill="#0d0c0e" />
      {gotas.map(([x, h], i) => (
        <motion.path key={i} d={`M${x - 2.4} 14v${h}a2.4 2.4 0 0 0 4.8 0V14Z`} fill="#0d0c0e"
          initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ transformOrigin: "top" }}
          transition={{ delay: atraso + i * .08, duration: 1.4, ease: [.3, 0, .2, 1] }} />
      ))}
    </svg>
  );
}

/** Círculo vermelho tracejado (contorno da lista de atrações na arte). */
export function CirculoTracejado({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 120" preserveAspectRatio="none" className={className} aria-hidden>
      <motion.ellipse cx="100" cy="60" rx="96" ry="55" fill="none" stroke="#e8242f" strokeWidth="2.5" strokeDasharray="9 7"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: .6 }} />
    </svg>
  );
}

/** Faixa correndo com o nome do evento. */
export function Faixa({ texto, className }: { texto: string; className?: string }) {
  const itens = Array.from({ length: 8 }, () => texto);
  return (
    <div className={clsx("overflow-hidden whitespace-nowrap", className)} aria-hidden>
      <div className="inline-flex animate-marquee">
        {[...itens, ...itens].map((t, i) => (
          <span key={i} className="mx-4 inline-flex items-center gap-4 font-display uppercase">
            {t} <span className="text-[.7em] text-rosa">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export const ATRACOES = ["Red carpet", "Shows covers", "Destaques do ano", "Formatura"];
