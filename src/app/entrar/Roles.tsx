"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Momento from "@/components/Momento";
import { APP, sonar } from "@/lib/sonar";

export const ROLES = [
  { id: "aspirante", t: "Aspirante", d: "Estado de tu postulación y tu entrevista", h: "/app/postulacion", c: "var(--luz)" },
  { id: "alumno", t: "Alumno", d: "Hoy, Taller, Obra, Edificio y Carnet", h: "/app", c: "var(--pig)" },
  { id: "docente", t: "Docente", d: "Tu clase, pruebas por criticar, talleres y grupos", h: "/app/docente", c: "var(--ond)" },
  { id: "egresado", t: "Egresado", d: "Tu portafolio, encargos, convocatorias y taller", h: "/app/egresado", c: "var(--cod)" },
] as const;

export default function Roles() {
  const r = useRouter();
  const [sel, setSel] = useState<string>("");
  useEffect(() => { setSel(new URLSearchParams(window.location.search).get("rol") ?? localStorage.getItem("um-rol") ?? ""); }, []);
  return (
    <Momento id="entrar-roles" style={{ marginTop: 40, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
      {ROLES.map((x) => (
        <button key={x.id} onClick={() => { localStorage.setItem("um-rol", x.id); sonar(APP.entrar); r.push(x.h); }} style={{ textAlign: "left", borderTop: `3px solid ${x.c}`, padding: "16px 0", outline: sel === x.id ? `1px solid ${x.c}` : undefined, outlineOffset: 6 }}>
          <span className="sa" style={{ fontSize: 40, display: "block" }}>{x.t}</span>
          <span className="lead" style={{ display: "block", marginTop: 8 }}>{x.d}</span>
          <span className="mo" style={{ display: "block", marginTop: 14, color: x.c }}>Entrar →</span>
        </button>
      ))}
    </Momento>
  );
}
