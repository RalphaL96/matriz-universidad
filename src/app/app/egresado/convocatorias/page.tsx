"use client";
import Link from "next/link";
import { useState } from "react";
import Rol from "../../Rol";
import { useLocal } from "@/lib/store";
import { APP, sonar } from "@/lib/sonar";
import { CONVOCATORIAS } from "@/lib/contenido";
import { EGRESADA } from "@/lib/portales";

// Convocatorias: primero las de su facultad, luego las abiertas a todos. Postular deja la obra adjunta.
export default function ConvocatoriasEgresado() {
  const [solo, setSolo] = useState(true);
  const [post, setPost] = useLocal<Record<string, boolean>>("um-egr-postulaciones", {});
  const lista = CONVOCATORIAS.filter((c) => !solo || c.fac === EGRESADA.fac || c.fac === "todas");
  return (
    <Rol rol="Egresada · Convocatorias" color="var(--cod)">
      <h1 className="sa" style={{ fontSize: "min(10vw, 40px)", marginTop: 8 }}>Convocatorias</h1>
      <label className="mo" style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 10.5, marginTop: 12 }}>
        <input type="checkbox" checked={solo} onChange={(e) => setSolo(e.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--ink)" }} /> Solo las que son para mí
      </label>
      {lista.map((c) => (
        <article key={c.slug} style={{ borderTop: "1px solid var(--ink)", padding: "14px 0", marginTop: 12 }}>
          <p className="mo mut" style={{ fontSize: 10 }}>{c.tipo} · cierra el {c.cierre}</p>
          <Link href={`/convocatorias/${c.slug}`} className="sc" style={{ fontSize: 22, display: "block", marginTop: 4 }}>{c.titulo}</Link>
          <p style={{ fontSize: 14, marginTop: 6, color: "var(--body)" }}>{c.resumen}</p>
          {post[c.slug] ? <p className="mo" style={{ fontSize: 10.5, marginTop: 10, borderLeft: "3px solid var(--cod)", paddingLeft: 8 }}>Postulaste con tu perfil de obra</p>
            : <button className="btn btn-ink" style={{ marginTop: 12, width: "100%" }} onClick={() => { setPost({ ...post, [c.slug]: true }); sonar(APP.aviso); }}><span>Postular con mi perfil</span><span>→</span></button>}
        </article>
      ))}
    </Rol>
  );
}
