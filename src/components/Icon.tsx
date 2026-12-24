import ICONOS from "@/lib/iconos.json";
const I = ICONOS as Record<string, string[]>;

// Normas con prohibición: la barra diagonal va encima de la retícula, con aire a cada lado.
// Mismas medidas que los PNG del set: media celda de barra y 0,95 de aire, a cada lado del eje.
const BARRA = new Set(["NU-01", "NU-02", "NU-05", "NU-07"]);
const AIRE = 0.95 * Math.SQRT2;
type P = [number, number];

// Recorta una celda y deja solo la parte con s·(x − y) ≥ AIRE
function recorte(celda: P[], s: 1 | -1): P[] {
  const d = ([x, y]: P) => s * (x - y) - AIRE;
  return celda.flatMap((a, i) => {
    const b = celda[(i + 1) % celda.length], da = d(a), db = d(b), out: P[] = da >= 0 ? [a] : [];
    if (da * db < 0) { const t = da / (da - db); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
    return out;
  });
}
const pts = (p: P[]) => p.map(([x, y]) => `${+x.toFixed(3)},${+y.toFixed(3)}`).join(" ");

export default function Icon({ code, size = 22, color = "currentColor", label }: { code: string; size?: number; color?: string; label?: string }) {
  const g = I[code] ?? [], barra = BARRA.has(code);
  const celdas = g.flatMap((row, y) => row.split("").flatMap((c, x): P[] => (c === "#" ? [[x, y]] : [])));
  return (
    <svg width={size} height={size} viewBox="0 0 9 9" shapeRendering={barra ? "geometricPrecision" : "crispEdges"} fill={color} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ display: "block", flex: "none" }}>
      {barra
        ? celdas.flatMap(([x, y]) => ([1, -1] as const).map((s) => {
            const p = recorte([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], s);
            return p.length > 2 ? <polygon key={`${x}-${y}-${s}`} points={pts(p)} /> : null;
          }))
        : celdas.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />)}
      {barra && <path d="M.3 .3 8.7 8.7" stroke={color} strokeWidth={1} fill="none" />}
    </svg>
  );
}
