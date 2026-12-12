import Link from "next/link";
import { fac, type Obra } from "@/lib/data";
export default function ObraCard({ o }: { o: Obra }) {
  const f = fac(o.facultad)!;
  const n = o.pruebas.length || Number(o.ficha.find(([k]) => k === "Pruebas")?.[1]) || 0;
  return (
    <Link href={`/obra/${o.slug}`} style={{ display: "block" }}>
      <div style={{ aspectRatio: "16/10", background: `url(${o.portada}) center/cover` }} role="img" aria-label={`Taller de ${f.nombre}`} />
      <div className="mo mut" style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 14, fontSize: 11 }}>
        <span className="sq" style={{ background: f.color }} />{f.nombre} · {o.carrera}
      </div>
      <h3 className="sc" style={{ fontSize: 30, marginTop: 8 }}>{o.titulo}</h3>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 15, color: "var(--body)" }}>
        <span>{o.alumno}</span><span className="mo mut" style={{ fontSize: 11 }}>{n} pruebas</span>
      </div>
    </Link>
  );
}
