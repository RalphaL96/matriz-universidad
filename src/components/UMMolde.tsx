"use client";
import { cell, shades } from "@/components/Tecnica";
import { UM_CELLS } from "@/lib/umcells";
import { FACULTADES, type FacId } from "@/lib/data";

// El UM como molde vacío que se va llenando: las 91 celdas del signo, ordenadas de oeste a este,
// se reparten en tantos tramos como preguntas. Cada respuesta entinta su tramo con la técnica de la
// facultad que más sumó (una unidad por celda, degradado que crece hacia el este, nunca un fondo).
// Al final, «tiraje»: todo el signo se vuelve a entintar con la técnica ganadora, de izquierda a derecha.

const S = 40;
const ORDEN = [...UM_CELLS].sort((a, b) => a[0] - b[0] || a[1] - b[1]);

export default function UMMolde({
  tramos, llenos, activo, tiraje, oscuro = true,
}: {
  tramos: number; llenos: (FacId | null)[]; activo?: number; tiraje?: FacId | null; oscuro?: boolean;
}) {
  const por = ORDEN.length / tramos;
  const linea = oscuro ? "rgba(255,255,255,.22)" : "rgba(14,14,19,.25)";
  return (
    <svg viewBox={`0 0 ${18 * S} ${9 * S}`} role="img" aria-label={`Signo UM: ${llenos.filter(Boolean).length} de ${tramos} partes completas`} style={{ width: "100%", display: "block", overflow: "visible" }}>
      {ORDEN.map(([a, b], i) => {
        const k = Math.min(tramos - 1, Math.floor(i / por));
        const f = tiraje ?? llenos[k] ?? null;
        const x = a * S, y = b * S;
        const vacia = (
          <rect x={x + 1} y={y + 1} width={S - 2} height={S - 2} fill="none" stroke={linea} strokeWidth={1}
            strokeDasharray={k === activo ? "4 3" : undefined} className={k === activo ? "um-activo" : undefined} />
        );
        if (!f) return <g key={`${a}-${b}`}>{vacia}</g>;
        const F = FACULTADES.find((z) => z.id === f)!;
        const t = 0.15 + 0.85 * (a / 17);
        const retraso = tiraje ? a * 45 : (i - k * por) * 35;
        return (
          <g key={`${a}-${b}-${f}-${tiraje ? "t" : "p"}`} className="um-celda" style={{ animationDelay: `${retraso}ms`, transformOrigin: `${x + S / 2}px ${y + S / 2}px` }}>
            {cell(F.tec, x, y, S, t * (F.tec === "PIG" ? 0.6 : F.tec === "COD" ? 0.25 : F.tec === "MAT" ? 0.6 : 0.9), shades(F.color), (a * 7 + b * 3) % 2 === 0, (a + b) % 2 === 1, "c", 0)}
          </g>
        );
      })}
    </svg>
  );
}
