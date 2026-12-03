"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";

export { GloboDisco } from "./globo-disco";

/** Logo prata (convertida da versão dourada oficial) recortada por linha, com reflexo de luz passando. */
function Prata({ src, proporcao, className, atraso = 0, duracao = .9 }: { src: string; proporcao: string; className?: string; atraso?: number; duracao?: number }) {
  const mascara = { WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" };
  return (
    <motion.div className={clsx("relative", className)} style={{ aspectRatio: proporcao }}
      initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} transition={{ delay: atraso, duration: duracao, ease: [.6, 0, .2, 1] }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="absolute inset-0 size-full drop-shadow-[0_.02em_.01em_rgba(0,0,0,.7)]" draggable={false} />
      <div className="brilho-passando absolute inset-0 mix-blend-screen" style={mascara} />
    </motion.div>
  );
}

/**
 * Letreiro "UNDER7 PREMIUM": caixa preta rasgada e inclinada com a logo oficial em prata
 * (public/marca/prata-under7.png e prata-premium.png) e explosões rosa nos cantos.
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
      <div className="rasgado granulado relative grid gap-[.2em] bg-tinta px-[.34em] pb-[.3em] pt-[.28em]">
        <Prata src="/marca/prata-under7.png" proporcao="806 / 260" className="w-[3.4em]" atraso={atraso + .3} />
        <Prata src="/marca/prata-premium.png" proporcao="806 / 123" className="w-[3.4em]" atraso={atraso + .9} duracao={.7} />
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

/** Versão pequena do letreiro (cabeçalhos): a logo prata inteira, em duas linhas. */
export function MarcaMini({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-block", className)} role="img" aria-label="Under7 Premium">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/marca/under7-premium-prata.png" alt="" className="block h-[2.2em] w-auto" draggable={false} />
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

/* ---------- tinta escorrendo ---------- */

function sorteador(semente: number) {
  let s = (semente * 9973 + 7) % 2147483647 || 1;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

/** Gera um padrão de tinta: faixa irregular no topo, gotas de largura e comprimento variados com pingo na ponta, respingos. */
function gerarTinta(variante: number) {
  const r = sorteador(variante);
  const f = (n: number) => n.toFixed(1);
  // faixa do topo com borda ondulada e irregular
  const pts: [number, number][] = [];
  const bojo = 30 + r() * 140, bojoL = 25 + r() * 35;
  for (let x = 0; x <= 200; x += 6) pts.push([x, 20 + r() * 18 + Math.sin(x / 17 + variante) * 7 + Math.max(0, 1 - Math.abs(x - bojo) / bojoL) * 26]);
  const yTopo = (x: number) => { const i = Math.min(pts.length - 2, Math.floor(x / 6)); const t = (x - pts[i][0]) / 6; return pts[i][1] * (1 - t) + pts[i + 1][1] * t; };
  let faixa = "M0 0H200";
  for (let i = pts.length - 1; i >= 0; i--) faixa += `L${f(pts[i][0])} ${f(pts[i][1])}`;
  faixa += "Z";

  const gotas: { d: string; cx: number; cy: number; rr: number; x: number; y0: number; atraso: number }[] = [];
  const n = 6 + Math.floor(r() * 5);
  for (let k = 0; k < n; k++) {
    const x = 8 + r() * 184, grossa = r() < .3;
    const w2 = (grossa ? 4 + r() * 4 : 1.6 + r() * 2.6);
    const y0 = yTopo(x) - 3, fim = y0 + 18 + Math.pow(r(), 1.5) * (grossa ? 330 : 260);
    const pesc = w2 * (0.55 + r() * 0.3), ond = (r() - .5) * w2 * 1.4, h = fim - y0;
    const d = `M${f(x - w2 * 1.9)} ${f(y0)}Q${f(x - w2)} ${f(y0 + 2)} ${f(x - w2)} ${f(y0 + 9)}` +
      `C${f(x - w2)} ${f(y0 + h * .35)} ${f(x - pesc + ond)} ${f(y0 + h * .7)} ${f(x - pesc + ond * .5)} ${f(fim)}` +
      `L${f(x + pesc + ond * .5)} ${f(fim)}` +
      `C${f(x + pesc + ond)} ${f(y0 + h * .7)} ${f(x + w2)} ${f(y0 + h * .35)} ${f(x + w2)} ${f(y0 + 9)}` +
      `Q${f(x + w2)} ${f(y0 + 2)} ${f(x + w2 * 1.9)} ${f(y0)}Z`;
    gotas.push({ d, cx: x + ond * .5, cy: fim, rr: pesc * (1.25 + r() * .35), x, y0, atraso: r() * .6 });
  }
  const respingos = Array.from({ length: 8 + Math.floor(r() * 10) }, () => {
    const x = r() * 200;
    return { cx: x, cy: yTopo(x) + 6 + Math.pow(r(), 2) * 70, rr: .6 + Math.pow(r(), 2) * 3.2 };
  });
  return { faixa, gotas, respingos };
}

/**
 * Tinta escorrendo do topo, com textura: borda irregular, gotas com pingo na ponta, respingos,
 * granulado e brilho de tinta molhada. Cada `variante` gera um padrão diferente.
 */
export function Escorrido({ className, atraso = 0, cor = "#0d0c0e", variante = 1 }: { className?: string; atraso?: number; cor?: string; variante?: number }) {
  const id = useId().replace(/:/g, "");
  const { faixa, gotas, respingos } = gerarTinta(variante);
  // granulado: pontinhos claros na tinta escura, escuros e suaves na tinta clara
  const hex = cor.replace("#", ""), lum = (parseInt(hex.slice(0, 2), 16) * .3 + parseInt(hex.slice(2, 4), 16) * .59 + parseInt(hex.slice(4, 6), 16) * .11) / 255;
  const grao = lum < .4 ? "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.6 .55" : "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 .32";
  return (
    <svg viewBox="0 0 200 400" preserveAspectRatio="none" className={className} aria-hidden>
      <defs>
        <filter id={`t${id}`} x="-10%" y="-5%" width="120%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".05 .015" numOctaves="3" seed={variante} result="onda" />
          <feDisplacementMap in="SourceGraphic" in2="onda" scale="5" xChannelSelector="R" yChannelSelector="G" result="tinta" />
          <feGaussianBlur in="tinta" stdDeviation="2.2" result="relevo" />
          <feSpecularLighting in="relevo" surfaceScale="3.5" specularConstant=".55" specularExponent="20" lightingColor="#ffffff" result="luz">
            <fePointLight x="-40" y="-80" z="160" />
          </feSpecularLighting>
          <feComposite in="luz" in2="tinta" operator="in" result="brilho" />
          <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed={variante + 5} result="ruido" />
          <feColorMatrix in="ruido" type="matrix" values={grao} result="grao" />
          <feComposite in="grao" in2="tinta" operator="in" result="graoNaTinta" />
          <feMerge><feMergeNode in="tinta" /><feMergeNode in="graoNaTinta" /><feMergeNode in="brilho" /></feMerge>
        </filter>
      </defs>
      <g filter={`url(#t${id})`} fill={cor}>
        <path d={faixa} />
        {gotas.map((g, i) => (
          <motion.g key={i} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ transformOrigin: `${g.x}px ${g.y0}px` }}
            transition={{ delay: atraso + g.atraso, duration: 1.6 + g.atraso, ease: [.3, 0, .2, 1] }}>
            <path d={g.d} />
            <circle cx={g.cx.toFixed(1)} cy={g.cy.toFixed(1)} r={g.rr.toFixed(2)} />
          </motion.g>
        ))}
        {respingos.map((p, i) => (
          <motion.circle key={i} cx={p.cx.toFixed(1)} cy={p.cy.toFixed(1)} r={p.rr.toFixed(2)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: atraso + .2 + i * .03 }} />
        ))}
      </g>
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
