"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";

export { GloboDisco } from "./globo-disco";

/**
 * Letreiro "UNDER7 PREMIUM": caixa preta rasgada e inclinada, com o UNDER7 da logo da escola
 * (public/marca/under7-letreiro.png) em prata cromada e o PREMIUM desenhado no mesmo traço da logo:
 * linha única, pontas arredondadas, verticais cheias e diagonais longas.
 * O tamanho vem do font-size do className (tudo em em).
 */
export function LogoPremium({ className, atraso = 0 }: { className?: string; atraso?: number }) {
  return (
    <motion.div
      className={clsx("relative inline-block", className)}
      initial={{ scale: .3, rotate: -24, opacity: 0 }}
      animate={{ scale: 1, rotate: -5, opacity: 1 }}
      transition={{ delay: atraso, type: "spring", stiffness: 170, damping: 13 }}
      role="img"
      aria-label="Under7 Premium"
    >
      <div className="rasgado granulado relative grid justify-items-center gap-[.2em] bg-tinta px-[.36em] pb-[.3em] pt-[.28em]">
        {/* UNDER7 da logo: aparece da esquerda para a direita, como uma pichação sendo feita */}
        <motion.div className="relative h-[1.3em] aspect-[627/236] drop-shadow-[0_.03em_0_rgba(0,0,0,.6)]"
          initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ delay: atraso + .3, duration: .9, ease: [.6, 0, .2, 1] }}>
          <div className="metal absolute inset-0" style={{ WebkitMaskImage: "url(/marca/under7-letreiro.png)", maskImage: "url(/marca/under7-letreiro.png)", WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }} />
        </motion.div>
        <PremiumTraco className="h-[.5em] w-[3.45em]" atraso={atraso + 1} />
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

/* Letras do PREMIUM no traço da logo (altura 100, traço 9, pontas redondas). Cada item: [largura, caminho]. */
const LETRAS_PREMIUM: [number, string][] = [
  [32, "M0 100V0H30L0 48"],                          // P: haste, topo reto e bojo triangular (como o D da logo)
  [38, "M0 100V0H30L0 48M10 40L38 100"],              // R: mesmo bojo + perna em diagonal longa
  [34, "M34 6L0 0V100L34 94M0 50L26 44"],             // E: barras levemente inclinadas
  [44, "M0 100V0L22 72L44 0V100"],                    // M: diagonais que se encontram embaixo (como o N da logo)
  [0, "M0 0V100"],                                    // I
  [34, "M0 0V100H34V0"],                              // U: base reta (como o D da logo)
  [44, "M0 100V0L22 72L44 0V100"],                    // M
];

export function PremiumTraco({ className, atraso = 0 }: { className?: string; atraso?: number }) {
  const id = useId().replace(/:/g, "");
  const total = 760, folga = (total - LETRAS_PREMIUM.reduce((a, [w]) => a + w, 0)) / (LETRAS_PREMIUM.length - 1);
  let x = 0;
  const posicoes = LETRAS_PREMIUM.map(([w]) => { const p = x; x += w + folga; return p; });
  return (
    <svg viewBox="-6 -6 772 112" preserveAspectRatio="xMidYMid meet" className={className} aria-hidden>
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="380" y2="60" gradientUnits="userSpaceOnUse" spreadMethod="reflect">
          <stop offset="0" stopColor="#8d8d94" /><stop offset=".25" stopColor="#f4f4f6" /><stop offset=".45" stopColor="#a9a9b0" />
          <stop offset=".6" stopColor="#ffffff" /><stop offset=".8" stopColor="#9d9da4" /><stop offset="1" stopColor="#e2e2e8" />
          <animateTransform attributeName="gradientTransform" type="translate" values="0 0; 760 0" dur="5s" repeatCount="indefinite" />
        </linearGradient>
      </defs>
      {LETRAS_PREMIUM.map(([, d], i) => (
        <motion.path key={i} d={d} transform={`translate(${posicoes[i].toFixed(1)} 0)`} fill="none" stroke={`url(#m${id})`} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: atraso + i * .12, duration: .5, ease: "easeOut" }} />
      ))}
    </svg>
  );
}

/** Versão pequena do letreiro (cabeçalhos): UNDER7 da logo e PREMIUM no mesmo traço, lado a lado. */
export function MarcaMini({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex items-end gap-[.35em]", className)} role="img" aria-label="Under7 Premium">
      <span className="metal inline-block h-[1.3em] aspect-[627/236]" style={{ WebkitMaskImage: "url(/marca/under7-letreiro.png)", maskImage: "url(/marca/under7-letreiro.png)", WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }} />
      <PremiumTraco className="mb-[.05em] h-[.62em] w-[4.3em]" />
    </span>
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

/** Brilho de 4 pontas piscando. */
export function Brilho({ className, atraso = 0, cor = "#ffffff" }: { className?: string; atraso?: number; cor?: string }) {
  return (
    <svg viewBox="-16 -16 32 32" className={clsx("animate-brilhar", className)} style={{ animationDelay: `${atraso}s` }} aria-hidden>
      <path d="M0-15 3.2-3.2 15 0 3.2 3.2 0 15-3.2 3.2-15 0-3.2-3.2Z" fill={cor} />
    </svg>
  );
}

/** Tinta preta escorrendo do topo. */
export function Escorrido({ className, atraso = 0, cor = "#0d0c0e" }: { className?: string; atraso?: number; cor?: string }) {
  const gotas = [[8, 120], [22, 60], [34, 190], [47, 90], [60, 150], [74, 70], [86, 210]];
  return (
    <svg viewBox="0 0 100 240" preserveAspectRatio="none" className={className} aria-hidden>
      <path d="M0 0h100v18c-8 6-14-2-22 4s-14 0-22 5-16-3-24 2S16 24 0 28Z" fill={cor} />
      {gotas.map(([x, h], i) => (
        <motion.path key={i} d={`M${x - 2.4} 14v${h}a2.4 2.4 0 0 0 4.8 0V14Z`} fill={cor}
          initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ transformOrigin: "top" }}
          transition={{ delay: atraso + i * .08, duration: 1.4, ease: [.3, 0, .2, 1] }} />
      ))}
    </svg>
  );
}

/** Marcas de spray (como os X vermelhos borrados ao fundo da arte). */
export function Spray({ className, cor = "#e8242f" }: { className?: string; cor?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <defs>
        <filter id={`sp${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="ruido" />
          <feDisplacementMap in="SourceGraphic" in2="ruido" scale="14" result="desloc" />
          <feGaussianBlur in="desloc" stdDeviation="3.2" />
        </filter>
      </defs>
      <g filter={`url(#sp${id})`} stroke={cor} strokeWidth="22" strokeLinecap="round" fill="none" opacity=".85">
        <path d="M40 40 160 165" /><path d="M165 35 45 160" />
      </g>
      {Array.from({ length: 24 }, (_, i) => {
        const a = i * 2.39996, r = 70 + (i * 37) % 40;
        return <circle key={i} cx={(100 + Math.cos(a) * r).toFixed(1)} cy={(100 + Math.sin(a) * r).toFixed(1)} r={(1 + (i % 4) * .8).toFixed(1)} fill={cor} opacity=".6" />;
      })}
    </svg>
  );
}

/** Pedaço de fita adesiva translúcida segurando papel. */
export function Fita({ className }: { className?: string }) {
  return (
    <div aria-hidden className={clsx("pointer-events-none bg-[#f3ead8]/75 shadow-[0_2px_6px_rgba(0,0,0,.18)] backdrop-blur-[1px]", className)}
      style={{ clipPath: "polygon(3% 0, 97% 4%, 100% 22%, 96% 46%, 100% 70%, 97% 100%, 2% 96%, 0 74%, 4% 50%, 0 26%)" }} />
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
