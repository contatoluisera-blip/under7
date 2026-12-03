"use client";

import { motion } from "framer-motion";
import clsx from "clsx";

/** "UNDER Premium": letras do UNDER sobem uma a uma, Premium entra em itálico com um tranco. */
export function TituloPremium({ className, atraso = 0, titulo = "Under Premium" }: { className?: string; atraso?: number; titulo?: string }) {
  const [a, ...resto] = titulo.split(" ");
  const b = resto.join(" ");
  return (
    <h1 className={clsx("leading-[.86]", className)} aria-label={titulo}>
      <span className="block overflow-hidden font-display uppercase" aria-hidden>
        {a.split("").map((l, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ delay: atraso + i * 0.06, type: "spring", stiffness: 260, damping: 22 }}
          >
            {l}
          </motion.span>
        ))}
      </span>
      {b && (
        <motion.span
          aria-hidden
          className="block font-sans italic font-black tracking-[-.03em]"
          initial={{ x: -40, opacity: 0, skewX: -12 }}
          animate={{ x: 0, opacity: 1, skewX: 0 }}
          transition={{ delay: atraso + a.length * 0.06 + 0.1, type: "spring", stiffness: 200, damping: 16 }}
        >
          {b}
        </motion.span>
      )}
    </h1>
  );
}

/* ---------- adesivos da colagem (mesma linguagem do site da Under7) ---------- */
export function Estrela({ className, cor = "#d7ff3a" }: { className?: string; cor?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path d="M50 4 61 38 96 38 68 59 79 94 50 72 21 94 32 59 4 38 39 38Z" fill={cor} stroke="#0a0a0b" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

export function Vinil({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <circle cx="50" cy="50" r="47" fill="#0a0a0b" />
      {[38, 31, 24].map((r) => <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#2c2a30" strokeWidth="1.5" />)}
      <circle cx="50" cy="50" r="15" fill="#ff4fd8" />
      <circle cx="50" cy="50" r="3" fill="#0a0a0b" />
      <path d="M22 26a40 40 0 0 1 22-14" stroke="rgba(255,255,255,.35)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Ingresso({ className, texto = "5 DEZ" }: { className?: string; texto?: string }) {
  return (
    <svg viewBox="0 0 160 70" className={className} aria-hidden>
      <path d="M6 6h148v20a9 9 0 0 0 0 18v20H6V44a9 9 0 0 0 0-18Z" fill="#f6f3ec" stroke="#0a0a0b" strokeWidth="3" />
      <path d="M118 10v50" stroke="#0a0a0b" strokeWidth="2" strokeDasharray="4 4" />
      <text x="62" y="42" textAnchor="middle" fontFamily="var(--font-anton)" fontSize="20" fill="#0a0a0b">{texto}</text>
      <text x="136" y="40" textAnchor="middle" fontFamily="var(--font-anton)" fontSize="14" fill="#ff4fd8">U7</text>
    </svg>
  );
}

export function Raio({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 100" className={className} aria-hidden>
      <path d="M36 2 6 58h22l-8 40 34-60H32Z" fill="#ff4fd8" stroke="#0a0a0b" strokeWidth="4" strokeLinejoin="round" />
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
            {t} <span className="text-[.7em]">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
