"use client";
import { useState } from "react";
import Rol from "../../Rol";
import { GRUPOS } from "@/lib/portales";

// Grupos: sus secciones, cuánto avanza cada alumno en su bitácora y su asistencia.
// Un alumno sin pruebas en una semana sale marcado para que el docente le escriba.
export default function DocenteGrupos() {
  const [g, setG] = useState(GRUPOS[0].id);
  const grupo = GRUPOS.find((x) => x.id === g)!;
  const max = Math.max(...grupo.alumnos.map((a) => a.pruebas));
  return (
    <Rol rol="Docente · Grupos" color="var(--ond)">
      <h1 className="sa" style={{ fontSize: 40, marginTop: 8 }}>Grupos</h1>
      <div style={{ display: "flex", gap: 6, marginTop: 14, flexWrap: "wrap" }}>
        {GRUPOS.map((x) => <button key={x.id} className="mo" aria-pressed={g === x.id} onClick={() => setG(x.id)} style={{ fontSize: 10.5, padding: "8px 10px", border: "1px solid var(--ink)", background: g === x.id ? "var(--ink)" : "transparent", color: g === x.id ? "#fff" : "var(--ink)" }}>{x.nombre}</button>)}
      </div>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 12 }}>{grupo.horario} · aula {grupo.aula} · {grupo.alumnos.length} alumnos</p>
      <div className="mo mut" style={{ display: "grid", gridTemplateColumns: "1fr 90px 44px", gap: 8, fontSize: 9.5, marginTop: 18 }}><span>Alumno</span><span>Pruebas</span><span style={{ textAlign: "right" }}>Asist.</span></div>
      <ul style={{ listStyle: "none" }}>
        {grupo.alumnos.slice().sort((a, b) => a.asist - b.asist).map((a) => {
          const alerta = a.ultima.includes("9 días") || a.asist < 75;
          return (
            <li key={a.id} style={{ display: "grid", gridTemplateColumns: "1fr 90px 44px", gap: 8, alignItems: "center", padding: "11px 0", borderTop: "1px solid #0e0e1326" }}>
              <span><span style={{ fontSize: 15, display: "block" }}>{a.nombre}</span><span className="mo mut" style={{ fontSize: 9.5, display: "block", marginTop: 2 }}>{a.carrera} · {a.sem}.º · última prueba {a.ultima}</span>
                {alerta && <span className="mo" style={{ fontSize: 9.5, display: "inline-block", marginTop: 4, background: "var(--mat)", color: "var(--ink)", padding: "2px 6px" }}>Escríbele</span>}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ height: 8, width: `${(a.pruebas / max) * 60}px`, background: "var(--ond)" }} /><span className="mo" style={{ fontSize: 10 }}>{a.pruebas}</span></span>
              <span className="mo" style={{ fontSize: 12, textAlign: "right" }}>{a.asist} %</span>
            </li>
          );
        })}
      </ul>
    </Rol>
  );
}
