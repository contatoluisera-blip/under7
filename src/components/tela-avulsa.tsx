"use client";

import { useEffect, useState } from "react";

/** Moldura das telas avulsas do telão: ocupa a tela, F alterna tela cheia, o cursor some parado. */
export function TelaAvulsa({ children }: { children: React.ReactNode }) {
  const [ocioso, setOcioso] = useState(false);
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
  return (
    <main className={`fixed inset-0 overflow-hidden bg-tinta ${ocioso ? "cursor-none" : ""}`}>
      {children}
      <p className={`fixed bottom-3 right-3 z-50 rounded-xl bg-black/80 px-4 py-2 text-xs text-off transition-opacity duration-500 ${ocioso ? "opacity-0" : ""}`}>
        <kbd className="rounded-md bg-white/15 px-1.5 font-bold">F</kbd> tela cheia
      </p>
    </main>
  );
}
