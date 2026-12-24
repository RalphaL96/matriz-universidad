import Link from "next/link";
import { fac, nPruebas, type Obra } from "@/lib/data";
import { nv } from "@/lib/texto";

/** La obra entera, sin recortes: la pieza final o, si aún no hay, la foto del proceso (1400 × 781). */
export function ObraImg({ o }: { o: Obra }) {
  return (
    <div style={{ aspectRatio: "1400/781", background: "var(--paper-2)", padding: o.pieza ? 16 : 0 }}>
      <img src={o.pieza ?? o.portada} alt={o.pieza ? `${o.titulo}, de ${o.alumno}` : `${o.titulo}: proceso en el taller`} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
    </div>
  );
}

export default function ObraCard({ o }: { o: Obra }) {
  const f = fac(o.facultad)!;
  return (
    <Link href={`/obra/${o.slug}`} style={{ display: "block" }}>
      <ObraImg o={o} />
      <div className="mo mut" style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 14, fontSize: 11 }}>
        <span className="sq" style={{ background: f.color }} />{f.nombre} · {o.carrera}
      </div>
      <h3 className="sc" style={{ fontSize: 30, marginTop: 8 }}>{nv(o.titulo)}</h3>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 15, color: "var(--body)" }}>
        <span>{o.alumno}</span><span className="mo mut" style={{ fontSize: 11 }}>{nPruebas(o)} pruebas</span>
      </div>
    </Link>
  );
}
