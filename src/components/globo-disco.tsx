"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";

/**
 * Globo espelhado em 3D, desenhado em canvas.
 * Cada espelhinho é um quadrilátero numa esfera de verdade: a esfera gira no próprio eixo (inclinado),
 * os espelhos de trás somem, as bordas escurecem e cada espelho reflete um "salão" com luzes
 * (branca, rosa e vermelha). Quando um espelho aponta a luz para quem olha, ele acende e solta um brilho.
 */

type V = [number, number, number];
interface Ladrilho { lat0: number; lat1: number; lon0: number; lon1: number; tom: number }

const FAIXAS = 26;          // faixas de latitude
const FOLGA = 0.84;         // tamanho do espelho dentro da célula (o resto vira a junta escura)
const INCLINACAO = 0.32;    // inclinação do eixo em radianos
const VELOCIDADE = 0.32;    // rad/s

const norm = (v: V): V => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const LUZES: { d: V; cor: V; forca: number; brilho: number }[] = [
  { d: norm([-0.5, 0.6, 0.62]), cor: [255, 255, 255], forca: 1.6, brilho: 26 },   // refletor principal (mancha de luz)
  { d: norm([-0.5, 0.6, 0.62]), cor: [255, 255, 255], forca: 2.2, brilho: 400 },  // ponto quente do refletor
  { d: norm([0.78, 0.12, 0.6]), cor: [243, 127, 156], forca: 1.1, brilho: 30 },   // luz rosa
  { d: norm([0.15, -0.78, 0.6]), cor: [232, 36, 47], forca: 0.8, brilho: 24 },    // luz vermelha de baixo
];

function montarLadrilhos(): Ladrilho[] {
  const l: Ladrilho[] = [];
  let semente = 7;
  const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  for (let i = 0; i < FAIXAS; i++) {
    const lat0 = -Math.PI / 2 + (i / FAIXAS) * Math.PI;
    const lat1 = -Math.PI / 2 + ((i + 1) / FAIXAS) * Math.PI;
    const n = Math.max(6, Math.round(FAIXAS * 2 * Math.cos((lat0 + lat1) / 2)));
    const desloc = rnd() * Math.PI * 2;
    for (let j = 0; j < n; j++) {
      l.push({ lat0, lat1, lon0: desloc + (j / n) * Math.PI * 2, lon1: desloc + ((j + 1) / n) * Math.PI * 2, tom: rnd() });
    }
  }
  return l;
}

export function GloboDisco({ className }: { className?: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = caixa.current, cv = tela.current;
    if (!el || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const ladrilhos = montarLadrilhos();
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const brilhos: { x: number; y: number; vida: number; t: number }[] = [];
    let W = 0, raf = 0, visivel = true, ultimo = performance.now(), angulo = 0.6;

    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = el.clientWidth;
      cv.width = Math.round(W * dpr); cv.height = Math.round(W * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ci = Math.cos(INCLINACAO), si = Math.sin(INCLINACAO);
    // ponto da esfera (lat, lon) já girado pelo ângulo e inclinado; z aponta para quem olha
    const ponto = (lat: number, lon: number): V => {
      const cl = Math.cos(lat);
      const x = cl * Math.sin(lon + angulo), y = Math.sin(lat), z = cl * Math.cos(lon + angulo);
      return [x, y * ci - z * si, y * si + z * ci];
    };

    const desenhar = (agora: number) => {
      const dt = Math.min((agora - ultimo) / 1000, 0.05);
      ultimo = agora;
      if (!parado) angulo += dt * VELOCIDADE;
      const R = W * 0.47, cx = W / 2, cy = W / 2;
      ctx.clearRect(0, 0, W, W);

      // corpo escuro (as juntas entre os espelhos)
      const corpo = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      corpo.addColorStop(0, "#3a383f"); corpo.addColorStop(1, "#0e0d10");
      ctx.fillStyle = corpo;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

      for (const t of ladrilhos) {
        const lm = (t.lat0 + t.lat1) / 2, om = (t.lon0 + t.lon1) / 2;
        const n = ponto(lm, om);
        if (n[2] <= 0.02) continue; // de costas para quem olha

        // espelho: reflexo da direção de quem olha (0,0,1) em torno da normal,
        // com cada espelho levemente torto (como num globo de verdade)
        const j1 = t.tom - 0.5, j2 = ((t.tom * 7.31) % 1) - 0.5;
        const r = norm([2 * n[2] * n[0] + j1 * 0.22, 2 * n[2] * n[1] + j2 * 0.22, 2 * n[2] * n[2] - 1]);
        let cr = 0, cg = 0, cb = 0;
        // "salão" refletido: teto mais claro que o chão, com variação de cada espelho
        const amb = 34 + 75 * Math.max(0, r[1] * 0.6 + 0.4) + 120 * t.tom * t.tom;
        cr = amb; cg = amb; cb = amb + 6;
        let pico = 0;
        for (const L of LUZES) {
          const d = Math.max(0, r[0] * L.d[0] + r[1] * L.d[1] + r[2] * L.d[2]);
          const s = Math.pow(d, L.brilho) * L.forca;
          cr += L.cor[0] * s; cg += L.cor[1] * s; cb += L.cor[2] * s;
          if (L.brilho > 300 && s > pico) pico = s;
        }
        // bordas da esfera mais escuras (espelhos vistos de lado refletem menos)
        const borda = 0.4 + 0.6 * Math.pow(n[2], 0.5);
        ctx.fillStyle = `rgb(${Math.min(255, cr * borda) | 0},${Math.min(255, cg * borda) | 0},${Math.min(255, cb * borda) | 0})`;

        // quatro cantos do espelho, encolhidos em direção ao centro para mostrar a junta
        const dl = (t.lat1 - t.lat0) * (1 - FOLGA) / 2, dn = (t.lon1 - t.lon0) * (1 - FOLGA) / 2;
        const cantos = [ponto(t.lat0 + dl, t.lon0 + dn), ponto(t.lat0 + dl, t.lon1 - dn), ponto(t.lat1 - dl, t.lon1 - dn), ponto(t.lat1 - dl, t.lon0 + dn)];
        ctx.beginPath();
        cantos.forEach((p, k) => { const X = cx + p[0] * R, Y = cy - p[1] * R; if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
        ctx.closePath(); ctx.fill();

        if (pico > 0.5 && !parado && Math.random() < 0.08 && brilhos.length < 5) {
          brilhos.push({ x: cx + n[0] * R, y: cy - n[1] * R, vida: 0.7 + Math.random() * 0.5, t: 0 });
        }
      }

      // volume: luz difusa por cima e sombra embaixo
      const vol = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, 0, cx, cy, R * 1.05);
      vol.addColorStop(0, "rgba(255,255,255,.18)"); vol.addColorStop(.45, "rgba(255,255,255,0)"); vol.addColorStop(1, "rgba(0,0,0,.45)");
      ctx.fillStyle = vol;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

      // brilhos de 4 pontas onde um espelho acerta a luz
      for (let i = brilhos.length - 1; i >= 0; i--) {
        const b = brilhos[i];
        b.t += dt;
        const k = Math.sin((b.t / b.vida) * Math.PI);
        if (b.t >= b.vida) { brilhos.splice(i, 1); continue; }
        const s = R * 0.16 * k;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.t * 1.5);
        ctx.fillStyle = `rgba(255,255,255,${0.95 * k})`;
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s * .14, -s * .14); ctx.lineTo(s, 0); ctx.lineTo(s * .14, s * .14);
        ctx.lineTo(0, s); ctx.lineTo(-s * .14, s * .14); ctx.lineTo(-s, 0); ctx.lineTo(-s * .14, -s * .14);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      if (visivel && !parado) raf = requestAnimationFrame(desenhar);
    };

    medir();
    const ro = new ResizeObserver(() => { medir(); if (parado) desenhar(performance.now()); });
    ro.observe(el);
    // só anima enquanto aparece na tela
    const io = new IntersectionObserver(([e]) => {
      const antes = visivel;
      visivel = e.isIntersecting;
      if (visivel && !antes) { ultimo = performance.now(); raf = requestAnimationFrame(desenhar); }
    });
    io.observe(el);
    raf = requestAnimationFrame(desenhar);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  return (
    <div ref={caixa} className={clsx("relative aspect-square", className)} aria-hidden>
      <canvas ref={tela} className="absolute inset-0 size-full" />
    </div>
  );
}
