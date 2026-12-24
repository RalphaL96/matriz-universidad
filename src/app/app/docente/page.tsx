"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Rol from "../Rol";
import { useLocal } from "@/lib/store";
import { DOCENTE, GRUPOS, POR_CRITICAR, RESERVAS_POR_APROBAR, CERTIFICACIONES_POR_FIRMAR, AGENDA_DOCENTE, MAQUINAS } from "@/lib/portales";

// Cara de docente · Hoy: su próxima clase con lista, lo que espera su firma y su día.
export default function DocenteHoy() {
  const [criticas] = useLocal<Record<string, unknown>>("um-doc-criticas", {});
  const [aprob] = useLocal<Record<string, string>>("um-doc-aprob", {});
  const [lista, setLista] = useLocal<Record<string, boolean>>("um-doc-lista", {});
  const [abierta, setAbierta] = useState(false);
  useEffect(() => { if (new URLSearchParams(window.location.search).get("lista")) setAbierta(true); }, []); // ?lista=1 abre la lista
  const g = GRUPOS[0];
  const pend = [
    { n: POR_CRITICAR.filter((p) => !criticas[p.id]).length, t: "pruebas por criticar", h: "/app/docente/pruebas" },
    { n: POR_CRITICAR.filter((p) => p.tiraje && !criticas[p.id]).length, t: "tirajes por aprobar", h: "/app/docente/pruebas?f=tiraje" },
    { n: RESERVAS_POR_APROBAR.filter((r) => !aprob[r.id]).length, t: "reservas por aprobar", h: "/app/docente/talleres" },
    { n: CERTIFICACIONES_POR_FIRMAR.filter((c) => !aprob[c.id]).length, t: "certificaciones por firmar", h: "/app/docente/talleres#certificaciones" },
  ];
  const presentes = g.alumnos.filter((a) => lista[a.id]).length;
  const mant = MAQUINAS.find((m) => m.estado === "mantenimiento");
  return (
    <Rol rol={`Docente · ${DOCENTE.area}`} color="var(--ond)">
      <h1 className="sa" style={{ fontSize: 44, marginTop: 8 }}>Hola, {DOCENTE.nombre.split(" ")[0]}</h1>

      <section aria-label="Próxima clase" className="dark" style={{ background: "var(--ink)", color: "#fff", padding: 18, marginTop: 18 }}>
        <div className="mo" style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "#9a968f" }}><span>Próxima clase</span><span>{g.horario.split("·")[1]}</span></div>
        <p className="sc" style={{ fontSize: 30, marginTop: 10 }}>{g.nombre}</p>
        <div className="mo" style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, marginTop: 8, color: "#c9c5be" }}><span>Taller {g.aula} · nivel N1</span><span>{g.alumnos.length} alumnos</span></div>
        <button className="btn btn-paper" style={{ width: "100%", marginTop: 14 }} onClick={() => setAbierta(!abierta)} aria-expanded={abierta}>
          <span>{abierta ? "Cerrar lista" : "Pasar lista"}</span><span>{presentes}/{g.alumnos.length}</span>
        </button>
        {abierta && (
          <ul style={{ listStyle: "none", marginTop: 10 }}>
            {g.alumnos.map((a) => (
              <li key={a.id}>
                <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderTop: "1px solid #ffffff26", fontSize: 15 }}>
                  {a.nombre}
                  <input type="checkbox" checked={!!lista[a.id]} onChange={(e) => setLista({ ...lista, [a.id]: e.target.checked })} style={{ width: 22, height: 22, accentColor: "var(--ond)" }} />
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mo mut" style={{ marginTop: 24, fontSize: 11 }}>Esperan tu firma</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
        {pend.map((x) => (
          <Link key={x.t} href={x.h} style={{ border: "1px solid var(--ink)", padding: "12px 12px 14px" }}>
            <span className="sa" style={{ fontSize: 40, display: "block", color: x.n ? "var(--ink)" : "var(--mut)" }}>{x.n}</span>
            <span className="mo" style={{ fontSize: 10, display: "block", marginTop: 4 }}>{x.t} →</span>
          </Link>
        ))}
      </div>

      <p className="mo mut" style={{ marginTop: 24, fontSize: 11 }}>Tu día</p>
      <ul style={{ listStyle: "none", marginTop: 6 }}>
        {AGENDA_DOCENTE.map((a) => (
          <li key={a.h} style={{ display: "grid", gridTemplateColumns: "56px 1fr", gap: 8, padding: "12px 0", borderTop: "1px solid #0e0e1326" }}>
            <span className="mo" style={{ fontSize: 13 }}>{a.h}</span>
            <span><span style={{ fontSize: 15.5, display: "block" }}>{a.t}</span><span className="mo mut" style={{ fontSize: 10, display: "block", marginTop: 3 }}>{a.d}</span></span>
          </li>
        ))}
      </ul>

      {mant && (
        <div style={{ display: "flex", gap: 10, alignItems: "baseline", borderTop: "3px solid var(--ink)", paddingTop: 12, marginTop: 16 }}>
          <span className="mo" style={{ fontSize: 10.5 }}>Aviso</span>
          <span style={{ fontSize: 14 }}>La {mant.nombre.toLowerCase()} está en mantenimiento hasta el {mant.hasta}. Las reservas pasaron a la insoladora 1.</span>
        </div>
      )}
    </Rol>
  );
}
