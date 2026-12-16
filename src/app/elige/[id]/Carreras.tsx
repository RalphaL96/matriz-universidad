"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fac, type FacId } from "@/lib/data";
import { CARRERA_RASGOS } from "@/lib/elige";

// Las dos carreras recomendadas llegan en la dirección (?c=a,b), para que el enlace compartido diga lo mismo.
export default function Carreras({ fac: id }: { fac: FacId }) {
  const f = fac(id)!;
  const [cs, setCs] = useState(f.carreras.slice(0, 2));
  useEffect(() => {
    const q = (new URLSearchParams(window.location.search).get("c") ?? "").split(",");
    const sel = q.map((s) => f.carreras.find((c) => c.slug === s)).filter((c): c is NonNullable<typeof c> => !!c);
    if (sel.length) setCs([...sel, ...f.carreras.filter((c) => !sel.includes(c))].slice(0, 2));
  }, [f]);
  return (
    <div style={{ marginTop: 48 }}>
      <p className="mo mut">Dos carreras para ti</p>
      {cs.map((c) => (
        <div key={c.slug} style={{ display: "grid", gridTemplateColumns: "minmax(220px, 1.2fr) 1.4fr auto", gap: 20, alignItems: "center", borderTop: "1px solid rgba(255,255,255,.35)", padding: "18px 0" }}>
          <Link href={`/facultades/${f.id}/${c.slug}`} className="sc" style={{ fontSize: 36 }}>{c.nombre}</Link>
          <span><span className="lead" style={{ display: "block" }}>{c.resumen}</span>{CARRERA_RASGOS[c.slug] && <span className="mut" style={{ display: "block", fontSize: 14.5, marginTop: 8 }}>Un martes cualquiera: {CARRERA_RASGOS[c.slug].dia}</span>}</span>
          <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href={`/facultades/${f.id}/${c.slug}`} className="btn btn-line">Ver carrera</Link>
            <Link href={`/admision/postular?facultad=${f.id}&carrera=${c.slug}`} className="btn" style={{ background: f.color, color: "var(--ink)" }}>Postular →</Link>
          </span>
        </div>
      ))}
    </div>
  );
}
