import ICONOS from "@/lib/iconos.json";
const I = ICONOS as Record<string, string[]>;
export default function Icon({ code, size = 22, color = "currentColor", label }: { code: string; size?: number; color?: string; label?: string }) {
  const g = I[code] ?? [];
  return (
    <svg width={size} height={size} viewBox="0 0 9 9" shapeRendering="crispEdges" fill={color} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ display: "block", flex: "none" }}>
      {g.flatMap((row, y) => row.split("").map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
    </svg>
  );
}
