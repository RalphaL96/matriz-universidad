"use client";
import { useEffect, useRef, useState } from "react";
import type { Tecnica as T } from "@/lib/data";

// Trama cinética. Cada celda es una unidad de la técnica y un mecanismo de la sobreventana
// (edificio/sobreventana/fuente/mech.py): t de 0 a 1 es el cierre de esa unidad.
// En reposo t sigue el degradado de marca (crece de izquierda a derecha).
// Al pasar el cursor por el bloque que contiene la trama, las unidades se mueven con la misma
// onda de la animación de la sobreventana (anim.py): la trama se funde y se expande.
// En pantallas táctiles la misma onda la mueve el scroll mientras la trama cruza la pantalla.

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hex(c: string) { return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); }
function mix(c: string, k: number, to = 0) {
  const [r, g, b] = hex(c);
  const f = (v: number) => Math.round(v + (to - v) * k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

export type Shade = { base: string; d16: string; d22: string; d28: string; d35: string; d45: string; d55: string; d18: string; l35: string; d08: string };
export function shades(col: string): Shade {
  return { base: col, d08: mix(col, 0.08), d16: mix(col, 0.16), d18: mix(col, 0.18), d22: mix(col, 0.22), d28: mix(col, 0.28), d35: mix(col, 0.35), d45: mix(col, 0.45), d55: mix(col, 0.55), l35: mix(col, 0.35, 255) };
}

const P = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");

export function cell(tec: T, X: number, Y: number, s: number, tt: number, sh: Shade, flip: boolean, back: boolean, k: string, det: number) {
  const t = Math.max(0, Math.min(1, tt));
  if (tec === "PIG") {
    // Diafragma de punto: disco de 8 hojas que crece; dos planos en damero para que los puntos se fundan.
    const r = s * (0.11 + 0.62 * t);
    const c = back && det > 0.01 ? mix(sh.base, 0.16 * det) : sh.base;
    const cx = X + s / 2, cy = Y + s / 2;
    const blades = [];
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4 + 0.3;
      blades.push(<line key={j} x1={cx + r * 0.18 * Math.cos(a)} y1={cy + r * 0.18 * Math.sin(a)} x2={cx + r * Math.cos(a + 0.25)} y2={cy + r * Math.sin(a + 0.25)} />);
    }
    return (
      <g key={k}>
        <circle cx={cx} cy={cy} r={r} fill={c} />
        {det > 0.01 && <g opacity={det}><g stroke={back ? mix(sh.d16, 0.22) : sh.d22} strokeWidth={s * 0.012}>{blades}</g>
        <circle cx={cx} cy={cy} r={s * 0.035} fill={back ? mix(sh.d16, 0.35) : sh.d35} /></g>}
      </g>
    );
  }
  if (tec === "MAT") {
    // Lamas de achurado: placa triangular que se pliega sobre la diagonal + 7 lamas que giran.
    const m = s * 0.015;
    const lerp = (p: [number, number], q: [number, number], u: number): [number, number] => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    const p0: [number, number] = [X + m, Y + m], p1: [number, number] = [X + s - m, Y + m], p2: [number, number] = [X + m, Y + s - m];
    const apex = lerp(lerp(p1, p2, 0.5), p0, Math.max(0.03, t));
    const seg = (u: number): [[number, number], [number, number]] => {
      const c = X + Y + s + u * (s - 2 * m);
      const xa = Math.max(X + m, c - (Y + s - m)), xb = Math.min(X + s - m, c - (Y + m));
      return [[xa, c - xa], [xb, c - xb]];
    };
    const lam = [];
    const n = 7;
    for (let j = 0; j < n; j++) {
      const u0 = (j + 0.5) / n, w = (1 / n) * (0.1 + t);
      const [A1, A2] = seg(Math.max(0, u0 - w / 2)), [B1, B2] = seg(Math.min(1, u0 + w / 2));
      lam.push(<polygon key={j} points={P([A1, A2, B2, B1])} fill={t > 0.02 ? sh.base : sh.d28} />);
    }
    return (
      <g key={k}>
        <polygon points={P([apex, p1, p2])} fill={sh.base} />
        <line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={sh.d28} strokeWidth={s * 0.02} />
        {lam}
        <polyline points={P([[X + s - m, Y + m], [X + s - m, Y + s - m], [X + m, Y + s - m]])} fill="none" stroke={sh.d28} strokeWidth={s * 0.035} />
      </g>
    );
  }
  if (tec === "LUZ") {
    // Píxel abatible: panel que gira sobre su eje vertical; de canto = abierto, de frente = cerrado.
    const th = ((1 - t) * Math.PI) / 2, Pn = s * 0.985;
    const w = Math.max(s * 0.025, Pn * Math.cos(th));
    const cx = X + s / 2;
    return (
      <g key={k}>
        <rect x={cx - w / 2} y={Y + (s - Pn) / 2} width={w} height={Pn} rx={Math.min(w / 2, s * 0.06)} fill={mix(sh.base, 0.45 * (1 - Math.cos(th)))} />
        <line x1={cx} y1={Y + s * 0.01} x2={cx} y2={Y + s * 0.99} stroke={sh.d55} strokeWidth={s * 0.012} />
      </g>
    );
  }
  if (tec === "OND") {
    // Lamas de ecualizador: 4 hojas que suben una tras otra como un vúmetro.
    const h = s * 0.25, e = t * 3;
    const pos = [0];
    for (let j = 1; j < 4; j++) pos.push(pos[j - 1] + h * Math.max(0, Math.min(1, e - (j - 1))));
    const out = [];
    for (let j = 3; j >= 0; j--) {
      const yb = Y + s - pos[j];
      const full = j === 0 || pos[j] - pos[j - 1] > h * 0.98;
      out.push(
        <g key={j}>
          <rect x={X + s * 0.03} y={yb - h * 1.04} width={s * 0.94} height={h * 1.04} fill={full ? sh.base : sh.d18} />
          <line x1={X + s * 0.03} y1={yb - h * 1.04} x2={X + s * 0.97} y2={yb - h * 1.04} stroke={sh.l35} strokeWidth={s * 0.012} />
        </g>,
      );
    }
    return <g key={k}>{out}</g>;
  }
  // COD · Tesela flexible: dos bandas de cuarto de anillo que se ensanchan hasta llenar la tesela.
  const w = s * (0.07 + 0.95 * t), h = s / 2;
  const d = flip
    ? `M${h} 0 A${h} ${h} 0 0 1 0 ${h} M${s} ${h} A${h} ${h} 0 0 0 ${h} ${s}`
    : `M${h} 0 A${h} ${h} 0 0 0 ${s} ${h} M0 ${h} A${h} ${h} 0 0 1 ${h} ${s}`;
  return (
    <svg key={k} x={X} y={Y} width={s} height={s} overflow="hidden" role="presentation">
      <path d={d} stroke={sh.base} strokeWidth={w} fill="none" />
    </svg>
  );
}

// En reposo cada técnica conserva la densidad de la trama de marca; al moverse recorre todo el cierre.
const REST: Record<T, number> = { PIG: 0.6, MAT: 0.6, LUZ: 0.85, OND: 1, COD: 0.2 };

const PERIODO = 4.5; // s de una onda completa; con el dedo, una pantalla de scroll

const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Tecnica({
  tec, color, cols, rows, seed = 7, cells, className, style, t0 = 0.15, hover = "auto",
}: {
  tec: T; color: string; cols: number; rows: number; seed?: number;
  cells?: [number, number][]; className?: string; style?: React.CSSProperties; t0?: number;
  /** "auto": anima al pasar sobre el enlace o bloque que contiene la trama, o con el scroll si es táctil. "off": siempre quieta. */
  hover?: "auto" | "off";
}) {
  const s = 40;
  const ref = useRef<SVGSVGElement>(null);
  const [{ amt, tau }, setAnim] = useState({ amt: 0, tau: 0 });

  useEffect(() => {
    if (hover === "off" || !ref.current || window.matchMedia("(hover: none)").matches) return;
    const host = (ref.current.closest("a, button, [data-trama]") as HTMLElement | null) ?? ref.current.parentElement;
    if (!host) return;
    let on = false, raf = 0, last = 0, a = 0, tt = 0;
    const loop = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      tt += dt;
      a += (on ? 1 : -1) * dt / 0.45;
      a = Math.max(0, Math.min(1, a));
      setAnim({ amt: a, tau: tt });
      if (on || a > 0) raf = requestAnimationFrame(loop);
      else { last = 0; raf = 0; }
    };
    const enter = () => { if (reduce()) return; on = true; if (!raf) raf = requestAnimationFrame(loop); };
    const leave = () => { on = false; if (!raf && a > 0) raf = requestAnimationFrame(loop); };
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", enter);
    host.addEventListener("focusout", leave);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focusin", enter);
      host.removeEventListener("focusout", leave);
    };
  }, [hover]);

  useEffect(() => {
    const svg = ref.current;
    if (hover === "off" || !svg || !window.matchMedia("(hover: none)").matches) return;
    let visible = false, raf = 0, last = 0, y = 0, mov = 0, a = 0, tt = 0;
    const loop = (now: number) => {
      raf = 0;
      if (!visible) { a = 0; last = 0; return setAnim({ amt: 0, tau: tt }); }
      if (last && now - last < 32) { raf = requestAnimationFrame(loop); return; } // 30 cuadros por segundo bastan
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      tt += ((window.scrollY - y) / window.innerHeight) * PERIODO;
      y = window.scrollY;
      const on = now - mov < 160;
      a = Math.max(0, Math.min(1, a + ((on ? 1 : -1) * dt) / 0.45));
      setAnim({ amt: a, tau: tt });
      if (on || a > 0) raf = requestAnimationFrame(loop); else last = 0;
    };
    const scroll = () => {
      if (reduce()) return;
      mov = performance.now();
      if (!raf) { y = window.scrollY; raf = requestAnimationFrame(loop); }
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return;
      visible = e.isIntersecting;
      if (visible) window.addEventListener("scroll", scroll, { passive: true });
      else window.removeEventListener("scroll", scroll);
    });
    io.observe(svg);
    return () => { io.disconnect(); window.removeEventListener("scroll", scroll); cancelAnimationFrame(raf); };
  }, [hover]);

  const r = rng(seed);
  const sh = shades(color);
  const list = cells ?? Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)] as [number, number]);
  const ease = amt * amt * (3 - 2 * amt);
  const items = list.map(([a, b]) => {
    let base = (a / Math.max(cols - 1, 1)) * 0.8 + (1 - b / Math.max(rows - 1, 1)) * 0.2;
    base = (t0 + (1 - t0) * base) * REST[tec];
    // Onda de la sobreventana: periodo 4,5 s, avanza de oeste a este y baja suave por filas.
    const wave = 0.5 - 0.5 * Math.cos((2 * Math.PI * tau) / PERIODO - a * 0.55 - b * 0.2 + Math.acos(1 - 2 * base));
    const t = base + (wave - base) * ease;
    return { a, b, t, flip: r() < 0.5 };
  });
  // Pigmento: el plano de atrás se dibuja primero para que los discos del frente lo tapen.
  const order = tec === "PIG" ? [...items.filter((c) => (c.a + c.b) % 2 === 1), ...items.filter((c) => (c.a + c.b) % 2 === 0)] : items;
  return (
    <svg ref={ref} viewBox={`0 0 ${cols * s} ${rows * s}`} className={className} style={style} preserveAspectRatio="xMinYMin slice" aria-hidden="true">
      {order.map((c) => cell(tec, c.a * s, c.b * s, s, c.t, sh, c.flip, (c.a + c.b) % 2 === 1, `${c.a}-${c.b}`, ease))}
    </svg>
  );
}
