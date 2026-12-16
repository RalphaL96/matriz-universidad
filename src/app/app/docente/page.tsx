"use client";
import Rol from "../Rol";
import { OBRAS } from "@/lib/data";
import { useLocal } from "@/lib/store";

// Cara de docente: pruebas por criticar y aprobar el tiraje, que publica la obra en la web.
const PENDIENTES = [
  { obra: OBRAS[0], prueba: "P15", alumno: OBRAS[0].alumno },
  { obra: OBRAS[1], prueba: "P09", alumno: OBRAS[1].alumno },
  { obra: OBRAS[5], prueba: "P11", alumno: OBRAS[5].alumno },
];
export default function Docente() {
  const [hechos, setHechos] = useLocal<Record<string, string>>("um-docente", {});
  return (
    <Rol rol="Docente · Prof. Carmen Ledezma" color="var(--ond)">
      <h1 className="sa" style={{ fontSize: 40, marginTop: 12 }}>Pruebas por criticar</h1>
      <div style={{ marginTop: 16 }}>
        {PENDIENTES.map(({ obra, prueba, alumno }) => {
          const k = `${obra.slug}-${prueba}`; const h = hechos[k];
          return (
            <div key={k} style={{ borderTop: "1px solid var(--ink)", padding: "14px 0" }}>
              <p className="mo mut" style={{ fontSize: 10.5 }}>{prueba} · {alumno}</p>
              <p className="sc" style={{ fontSize: 24, marginTop: 4 }}>{obra.titulo}</p>
              {h ? <p className="mo" style={{ marginTop: 8, fontSize: 11 }}>{h}</p> : (
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button className="btn btn-line" style={{ flex: 1, padding: "10px 12px" }} onClick={() => setHechos({ ...hechos, [k]: "Crítica enviada" })}>Criticar</button>
                  <button className="btn btn-ink" style={{ flex: 1, padding: "10px 12px" }} onClick={() => setHechos({ ...hechos, [k]: "Tiraje aprobado · se publica en Obra" })}>Aprobar tiraje</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Rol>
  );
}
