import Tecnica from "./Tecnica";
import type { Facultad } from "@/lib/data";

// Retrato del carnet mientras no hay foto: la trama de la facultad y las iniciales de la persona.
export default function Retrato({ nombre, fac: f, width = 84 }: { nombre: string; fac: Facultad; width?: number }) {
  const ini = nombre.split(" ").map((x) => x[0]).slice(0, 2).join("");
  return (
    <div role="img" aria-label={`Iniciales de ${nombre} sobre la trama de ${f.nombre}`} style={{ width, flex: "none", alignSelf: "flex-start", border: `1px solid ${f.color}` }}>
      <Tecnica tec={f.tec} color={f.color} cols={6} rows={4} seed={nombre.length} style={{ width: "100%", aspectRatio: "6/4", display: "block" }} />
      <p className="sa" aria-hidden="true" style={{ fontSize: width * 0.46, lineHeight: 1, textAlign: "center", background: f.color, color: "var(--ink)", padding: "6px 0" }}>{ini}</p>
    </div>
  );
}
