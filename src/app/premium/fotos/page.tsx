"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, AtSign, Camera, Clock } from "lucide-react";
import { CONFIG_PADRAO, mural, type ConfigTelao } from "@/lib/mural";
import { Brilho, Escorrido, GloboDisco, LogoPremium, SeloData } from "@/components/marca";

/** Página aberta pelo QR da tela de divulgação: o link das fotos oficiais de cada sessão. */
export default function FotosOficiais() {
  const [cfg, setCfg] = useState<ConfigTelao | null>(null);
  useEffect(() => mural().observarConfig(setCfg), []);
  const c = cfg ?? CONFIG_PADRAO;
  const sessoes = c.sessoes.length ? c.sessoes : [];

  return (
    <main className="min-h-dvh bg-tinta">
      <header className="papel granulado relative overflow-hidden px-5 pb-10 pt-8 text-tinta">
        <Escorrido variante={36} atraso={.3} className="absolute left-0 top-0 h-40 w-16" />
        <div className="absolute -right-10 -top-6 w-36 animate-flutuar"><GloboDisco className="w-full drop-shadow-[0_12px_20px_rgba(0,0,0,.35)]" /></div>
        <Brilho className="absolute right-32 top-24 w-5" />
        <div className="relative mx-auto grid max-w-md gap-5">
          <LogoPremium atraso={.1} className="justify-self-start text-[clamp(40px,12vw,64px)]" />
          <div className="flex items-end justify-between gap-3">
            <h1 className="font-display text-6xl uppercase leading-[.88]">Fotos<br /><span className="text-off [text-shadow:4px_4px_0_#e8242f]">oficiais</span></h1>
            <SeloData atraso={.8} className="w-24 shrink-0 text-[13px]" />
          </div>
          <p className="font-bold leading-snug">{c.chamadaFotos}</p>
        </div>
      </header>

      <section className="mx-auto grid max-w-md gap-3 px-5 py-8">
        {cfg && !sessoes.length && <Aguarde texto="As fotos oficiais vão aparecer aqui assim que a equipe publicar." />}
        {sessoes.map((s, k) => (
          <motion.div key={s.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 + k * .08, type: "spring", stiffness: 200, damping: 22 }}>
            {s.linkFotos ? (
              <a href={s.linkFotos} target="_blank" rel="noopener noreferrer"
                className="flex min-h-20 items-center justify-between gap-3 rounded-3xl bg-rosa py-3 pl-5 pr-3 text-tinta shadow-[5px_5px_0_#e8242f] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#e8242f]">
                <span className="grid">
                  <span className="text-xs font-extrabold uppercase tracking-wider opacity-70">Ver fotos</span>
                  <span className="text-xl font-extrabold leading-tight">{s.nome}</span>
                </span>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-tinta text-rosa"><ArrowUpRight className="size-6" /></span>
              </a>
            ) : (
              <div className="flex min-h-20 items-center justify-between gap-3 rounded-3xl border border-white/15 py-3 pl-5 pr-3">
                <span className="grid">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-cinza">Em breve</span>
                  <span className="text-xl font-extrabold leading-tight">{s.nome}</span>
                </span>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/10 text-cinza"><Clock className="size-5" /></span>
              </div>
            )}
          </motion.div>
        ))}
        {sessoes.some((s) => !s.linkFotos) && (
          <p className="flex items-start gap-2 px-1 pt-1 text-sm text-cinza"><Camera className="mt-0.5 size-4 shrink-0" /> As fotos são tratadas pela nossa equipe e publicadas logo depois do espetáculo. Guarde este link.</p>
        )}

        <a href="https://www.instagram.com/under7artes/" target="_blank" rel="noopener noreferrer"
          className="mt-6 flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/20 font-extrabold">
          <AtSign className="size-5" /> Siga @under7artes
        </a>
      </section>
    </main>
  );
}

function Aguarde({ texto }: { texto: string }) {
  return <p className="rounded-3xl border border-white/15 p-5 text-center text-off/80">{texto}</p>;
}
