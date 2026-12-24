"use client";
import Link from "next/link";
import Rol from "../Rol";
import { useLocal } from "@/lib/store";
import { fac } from "@/lib/data";

type P = { folio: string; nombre: string; facultad: string; carrera: string; fecha: string; estado?: string };
const ETAPAS = ["Recibida", "Entrevista y taller de prueba", "Resultado", "Inscripción"];

// Cara de aspirante: cierra el callejón sin salida después de postular (hallazgo 2).
export default function Postulacion() {
  const [ps, , ready] = useLocal<P[]>("um-postulaciones", []);
  const p = ps[ps.length - 1];
  const f = p ? fac(p.facultad) : undefined;
  const car = f?.carreras.find((c) => c.slug === p?.carrera);
  return (
    <Rol rol="Aspirante" color="var(--luz)">
      <h1 className="sa" style={{ fontSize: "min(8.6vw, 40px)", marginTop: 12 }}>Mi&nbsp;postulación</h1>
      {ready && !p && (
        <div style={{ marginTop: 20 }}>
          <p className="lead">Aún no hay una postulación en este navegador.</p>
          <Link href="/admision/postular" className="btn btn-ink" style={{ marginTop: 16, width: "100%" }}><span>Postular</span><span>→</span></Link>
        </div>
      )}
      {p && (
        <>
          <p className="lead" style={{ marginTop: 8 }}>{p.nombre}</p>
          <section className="dark" style={{ marginTop: 20, padding: 16 }}>
            <p className="mo mut" style={{ fontSize: 10.5 }}>Folio</p>
            <p className="sa" style={{ fontSize: 34, color: f?.color, marginTop: 6 }}>{p.folio}</p>
            <p className="sc" style={{ fontSize: 24, marginTop: 8 }}>{car?.nombre ?? p.carrera}</p>
            <p className="mo" style={{ fontSize: 10.5, color: "var(--sub-d)", marginTop: 6 }}>{f?.nombre} · nivel {f?.nivel}</p>
          </section>
          <ol style={{ listStyle: "none", marginTop: 20 }}>
            {ETAPAS.map((e, i) => (
              <li key={e} style={{ display: "grid", gridTemplateColumns: "24px 1fr", gap: 10, borderTop: "1px solid var(--ink)", padding: "12px 0", color: i === 0 ? "var(--ink)" : "var(--mut)" }}>
                <span className="mo">{i === 0 ? "■" : "□"}</span>
                <span><span className="sc" style={{ fontSize: 22 }}>{e}</span>{i === 1 && <><br /><span className="mo" style={{ fontSize: 10.5 }}>Entre el 9 y el 20 de agosto · la fecha llega por correo</span></>}</span>
              </li>
            ))}
          </ol>
          <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
            <Link href="/admision/costos" className="btn btn-line"><span>Costos y becas</span><span>→</span></Link>
            <Link href="/edificio#visita" className="btn btn-line"><span>Agendar visita</span><span>→</span></Link>
          </div>
        </>
      )}
    </Rol>
  );
}
