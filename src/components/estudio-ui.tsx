"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import clsx from "clsx";

/** Logo branca "UNDER7 ESCOLA DE ARTES" (public/marca/under7-escola-de-artes.png), recortada da margem transparente do arquivo. */
export function LogoEscola({ className }: { className?: string }) {
  return (
    <span className={clsx("relative block aspect-[620/290] overflow-hidden", className)} role="img" aria-label="Under7 Escola de Artes">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/marca/under7-escola-de-artes.png" alt="" draggable={false}
        className="absolute left-[-20.2%] top-[-98.3%] w-[139.4%] max-w-none" />
    </span>
  );
}

export function Botao({ children, variante = "pri", className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "pri" | "sec" | "claro" }) {
  return (
    <button type="button" {...p}
      className={clsx("inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-6 text-lg font-extrabold transition active:scale-[.98] disabled:opacity-40 disabled:active:scale-100",
        variante === "pri" && "bg-rosa text-tinta shadow-[5px_5px_0_#e8242f]",
        variante === "sec" && "border-2 border-white/30 text-off",
        variante === "claro" && "bg-tinta text-off shadow-[5px_5px_0_#e8242f]",
        className)}>
      {children}
    </button>
  );
}

export function Erro({ texto }: { texto: string }) {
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

/** Caixa de seleção grande e acessível (o input real fica escondido, mas focável). Nunca vem marcada por padrão. */
export function Marcador({ marcado, onChange, children, className }: { marcado: boolean; onChange: (v: boolean) => void; children: React.ReactNode; className?: string }) {
  return (
    <label className={clsx("estudio-marcador flex cursor-pointer items-start gap-3 text-sm leading-snug", className)}>
      <input type="checkbox" checked={marcado} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className={clsx("mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-2 transition peer-focus-visible:ring-2 peer-focus-visible:ring-rosa peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-tinta",
        marcado ? "border-rosa bg-rosa text-tinta" : "border-white/40")}>
        {marcado && <Check className="size-4" strokeWidth={3} />}
      </span>
      <span>{children}</span>
    </label>
  );
}

export const campoCls = "min-h-14 w-full rounded-2xl border-2 border-transparent bg-off px-4 text-base text-tinta outline-none transition placeholder:text-cinza focus:border-rosa focus:shadow-[0_0_0_4px_rgba(243,127,156,.3)]";
