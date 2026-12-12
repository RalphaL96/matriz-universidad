import type { Tecnica as T } from "@/lib/data";

// Un glifo por celda. La intensidad t (0 a 1) vive en cada unidad y crece de izquierda a derecha.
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

function glyph(tec: T, x: number, y: number, s: number, t: number, col: string, r: () => number, k: string) {
  if (tec === "PIG") {
    const rad = s * (0.14 + 0.36 * t);
    return <circle key={k} cx={x + s / 2} cy={y + s / 2} r={rad} fill={col} />;
  }
  if (tec === "MAT") {
    const m = s * 0.06, w = s * 0.05, n = 2 + Math.round(t * 6);
    const lines = [];
    for (let j = 1; j < n; j++) {
      const u = j / n;
      lines.push(<line key={j} x1={x + m + (s - 2 * m) * u} y1={y + s - m} x2={x + s - m} y2={y + m + (s - 2 * m) * u} />);
    }
    return (
      <g key={k} stroke={col} strokeWidth={w} fill="none">
        <polygon points={`${x + m},${y + m} ${x + s - m},${y + m} ${x + m},${y + s - m}`} fill={t > 0.45 ? col : "none"} />
        {lines}
        <polyline points={`${x + s - m},${y + m} ${x + s - m},${y + s - m} ${x + m},${y + s - m}`} />
      </g>
    );
  }
  if (tec === "LUZ") {
    return <rect key={k} x={x + s * 0.08} y={y + s * 0.08} width={s * 0.84} height={s * 0.84} rx={s * 0.16} fill={col} fillOpacity={0.25 + 0.75 * t} />;
  }
  if (tec === "OND") {
    const n = 1 + Math.round(t * 3);
    return (
      <g key={k} fill={col}>
        {Array.from({ length: n }, (_, i) => (
          <rect key={i} x={x + s * 0.08} y={y + s * (0.74 - i * 0.24)} width={s * 0.84} height={s * 0.18} />
        ))}
      </g>
    );
  }
  const w = s * (0.06 + 0.2 * t);
  const flip = r() < 0.5;
  const h = s / 2;
  const d = flip
    ? `M${x + h} ${y} A${h} ${h} 0 0 1 ${x} ${y + h} M${x + s} ${y + h} A${h} ${h} 0 0 0 ${x + h} ${y + s}`
    : `M${x + h} ${y} A${h} ${h} 0 0 0 ${x + s} ${y + h} M${x} ${y + h} A${h} ${h} 0 0 1 ${x + h} ${y + s}`;
  return <path key={k} d={d} stroke={col} strokeWidth={w} fill="none" />;
}

export default function Tecnica({
  tec, color, cols, rows, seed = 7, cells, className, style, t0 = 0.15,
}: {
  tec: T; color: string; cols: number; rows: number; seed?: number;
  cells?: [number, number][]; className?: string; style?: React.CSSProperties; t0?: number;
}) {
  const s = 40;
  const r = rng(seed);
  const list = cells ?? Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)] as [number, number]);
  return (
    <svg viewBox={`0 0 ${cols * s} ${rows * s}`} className={className} style={style} preserveAspectRatio="xMinYMin slice" aria-hidden="true">
      {list.map(([a, b]) => {
        let t = (a / Math.max(cols - 1, 1)) * 0.8 + (1 - b / Math.max(rows - 1, 1)) * 0.2;
        t = t0 + (1 - t0) * t;
        return glyph(tec, a * s, b * s, s, t, color, r, `${a}-${b}`);
      })}
    </svg>
  );
}
