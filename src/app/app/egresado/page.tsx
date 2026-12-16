"use client";
import Link from "next/link";
import Rol from "../Rol";
import { OBRAS, fac } from "@/lib/data";
import { useLocal } from "@/lib/store";

// Cara de egresado: su perfil de obra, disponibilidad para encargos y carnet de egresado.
const O = OBRAS[0];
export default function Egresado() {
  const [disp, setDisp] = useLocal<boolean>("um-disponible", !!O.disponible);
  const f = fac(O.facultad)!;
  return (
    <Rol rol={`Egresada · ${O.alumno}`} color="var(--cod)">
      <h1 className="sa" style={{ fontSize: 40, marginTop: 12 }}>Mi perfil de obra</h1>
      <Link href={`/obra/${O.slug}`} style={{ display: "block", marginTop: 16 }}>
        <div style={{ aspectRatio: "16/10", background: `url(${O.portada}) center/cover` }} role="img" aria-label={O.titulo} />
        <p className="sc" style={{ fontSize: 24, marginTop: 10 }}>{O.titulo}</p>
        <p className="mo mut" style={{ fontSize: 10.5, marginTop: 4 }}>{f.nombre} · Tiraje {O.anio} · ver perfil público →</p>
      </Link>
      <label className="mo" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--ink)", borderBottom: "1px solid var(--ink)", padding: "14px 0", marginTop: 20, fontSize: 11 }}>
        Disponible para encargos
        <input type="checkbox" checked={disp} onChange={(e) => setDisp(e.target.checked)} style={{ width: 22, height: 22, accentColor: "var(--ink)" }} />
      </label>
      <p style={{ fontSize: 13.5, color: "var(--body)", marginTop: 8 }}>Las empresas te encuentran en Obra y te escriben por vinculación, sin ver tus datos.</p>
      <div style={{ display: "grid", gap: 8, marginTop: 20 }}>
        <Link href="/convocatorias" className="btn btn-ink"><span>Convocatorias</span><span>→</span></Link>
        <Link href="/app/carnet" className="btn btn-line"><span>Carnet de egresada</span><span>→</span></Link>
      </div>
    </Rol>
  );
}
