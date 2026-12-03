"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";

/**
 * Reflexos de globo espelhado numa parede escura: pontos de luz que correm de lado
 * (como quando o globo gira no salão), com tamanhos e velocidades por profundidade,
 * piscando e sumindo nas bordas. Desenhado em canvas, atrás do conteúdo.
 */
interface Ponto { x: number; y: number; r: number; v: number; fase: number; rosa: boolean }

export function ReflexosDisco({ className, quantidade = 70, velocidade = 1 }: { className?: string; quantidade?: number; velocidade?: number }) {
  const caixa = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = caixa.current, cv = tela.current;
    if (!el || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // um brilho pré-desenhado, reaproveitado em todos os pontos (leve para o celular)
    const sprite = (cor: string) => {
      const s = document.createElement("canvas");
      s.width = s.height = 64;
      const g = s.getContext("2d")!;
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(.18, cor);
      gr.addColorStop(.45, cor.replace(/[\d.]+\)$/, ".25)"));
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      return s;
    };
    const branco = sprite("rgba(255,250,252,.9)"), rosa = sprite("rgba(243,127,156,.9)");

    let semente = 11;
    const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
    const pontos: Ponto[] = Array.from({ length: quantidade }, () => {
      const prof = rnd();
      return { x: rnd(), y: rnd(), r: 3 + prof * 9, v: (0.025 + prof * 0.05) * velocidade, fase: rnd() * Math.PI * 2, rosa: rnd() < 0.22 };
    });

    let W = 0, H = 0, raf = 0, visivel = true, ultimo = performance.now(), t = 0;
    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = el.clientWidth; H = el.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const desenhar = (agora: number) => {
      const dt = Math.min((agora - ultimo) / 1000, 0.05);
      ultimo = agora; t += dt;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      const escala = Math.max(W, H) / 1200 + 0.5;
      for (const p of pontos) {
        if (!parado) { p.x += p.v * dt; if (p.x > 1.08) { p.x = -0.08; p.y = rnd(); } }
        // some nas bordas e pisca como um espelho passando pela luz
        const borda = Math.sin(Math.min(1, Math.max(0, (p.x + 0.08) / 1.16)) * Math.PI);
        const pisca = 0.55 + 0.45 * Math.sin(t * 2.3 + p.fase);
        const a = borda * pisca;
        if (a < 0.03) continue;
        const r = p.r * escala * (0.8 + 0.4 * pisca);
        // levemente achatado na horizontal, como luz batendo na parede em ângulo
        ctx.globalAlpha = a;
        ctx.drawImage(p.rosa ? rosa : branco, p.x * W - r * 1.3, p.y * H - r, r * 2.6, r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      if (visivel && !parado) raf = requestAnimationFrame(desenhar);
    };

    medir();
    const ro = new ResizeObserver(() => { medir(); if (parado) desenhar(performance.now()); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      const antes = visivel;
      visivel = e.isIntersecting;
      if (visivel && !antes) { ultimo = performance.now(); raf = requestAnimationFrame(desenhar); }
    });
    io.observe(el);
    raf = requestAnimationFrame(desenhar);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [quantidade, velocidade]);

  return (
    <div ref={caixa} className={clsx("pointer-events-none absolute inset-0", className)} aria-hidden>
      <canvas ref={tela} className="absolute inset-0 size-full" />
    </div>
  );
}
