"use client";
import Rol from "../../Rol";
import { useLocal } from "@/lib/store";
import { APP, sonar } from "@/lib/sonar";
import { DOCENTE, MAQUINAS, RESERVAS_POR_APROBAR, CERTIFICACIONES_POR_FIRMAR, type Maquina } from "@/lib/portales";

const PUNTO: Record<Maquina["estado"], string> = { libre: "var(--cod)", "en uso": "var(--ond)", mantenimiento: "var(--mat)" };

// Talleres: el estado de las máquinas a su cargo, las reservas que piden su visto bueno
// y las certificaciones que esperan su firma.
export default function DocenteTalleres() {
  const [aprob, setAprob] = useLocal<Record<string, string>>("um-doc-aprob", {});
  const [fallas, setFallas] = useLocal<Record<string, boolean>>("um-doc-fallas", {});
  const marcar = (id: string, v: string) => { setAprob({ ...aprob, [id]: v }); sonar(APP.aviso); };
  return (
    <Rol rol={`Docente · ${DOCENTE.taller}`} color="var(--ond)">
      <h1 className="sa" style={{ fontSize: 40, marginTop: 8 }}>Talleres</h1>

      <p className="mo mut" style={{ marginTop: 18, fontSize: 11 }}>Máquinas ahora</p>
      <ul style={{ listStyle: "none", marginTop: 6 }}>
        {MAQUINAS.map((m) => {
          const estado = fallas[m.id] ? "mantenimiento" : m.estado;
          return (
            <li key={m.id} style={{ display: "grid", gridTemplateColumns: "12px 1fr auto", gap: 10, alignItems: "center", padding: "11px 0", borderTop: "1px solid #0e0e1326" }}>
              <span style={{ width: 10, height: 10, background: PUNTO[estado] }} aria-hidden="true" />
              <span><span style={{ fontSize: 15, display: "block" }}>{m.nombre}</span>
                <span className="mo mut" style={{ fontSize: 10, display: "block", marginTop: 2 }}>{estado}{estado === "en uso" ? ` · ${m.quien} hasta ${m.hasta}` : estado === "mantenimiento" ? (fallas[m.id] ? " · reportada por ti" : ` · hasta el ${m.hasta}`) : ""}</span></span>
              {m.estado !== "mantenimiento" && (
                <button className="mo" onClick={() => { setFallas({ ...fallas, [m.id]: !fallas[m.id] }); sonar(APP.aviso); }} style={{ fontSize: 10, border: "1px solid var(--ink)", padding: "6px 8px" }}>{fallas[m.id] ? "Ya funciona" : "Reportar falla"}</button>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mo mut" style={{ marginTop: 24, fontSize: 11 }}>Reservas que piden tu visto bueno</p>
      {RESERVAS_POR_APROBAR.map((r) => (
        <div key={r.id} style={{ borderTop: "1px solid var(--ink)", padding: "12px 0" }}>
          <p className="mo mut" style={{ fontSize: 10 }}>{r.cuando}</p>
          <p style={{ fontSize: 16, marginTop: 4 }}><b>{r.alumno}</b> · {r.maquina}</p>
          <p className="mut" style={{ fontSize: 13, marginTop: 4 }}>{r.motivo}</p>
          {aprob[r.id] ? <p className="mo" style={{ fontSize: 10.5, marginTop: 8 }}>{aprob[r.id] === "si" ? "Aprobada · el alumno ya la ve en su app" : "Rechazada · le pedimos acompañante"}</p> : (
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button className="btn btn-ink" style={{ flex: 1, padding: "10px 12px" }} onClick={() => marcar(r.id, "si")}>Aprobar</button>
              <button className="btn btn-line" style={{ flex: 1, padding: "10px 12px" }} onClick={() => marcar(r.id, "no")}>Con acompañante</button>
            </div>
          )}
        </div>
      ))}

      <p id="certificaciones" className="mo mut" style={{ marginTop: 24, fontSize: 11 }}>Certificaciones por firmar</p>
      {CERTIFICACIONES_POR_FIRMAR.map((c) => (
        <div key={c.id} style={{ borderTop: "1px solid var(--ink)", padding: "12px 0" }}>
          <p style={{ fontSize: 16 }}><b>{c.alumno}</b></p>
          <p className="mo" style={{ fontSize: 10.5, marginTop: 4 }}>{c.tec}</p>
          <p className="mut" style={{ fontSize: 13, marginTop: 4 }}>{c.detalle}</p>
          {aprob[c.id] ? <p className="mo" style={{ fontSize: 10.5, marginTop: 8 }}>Firmada · ya puede reservar sola</p>
            : <button className="btn" style={{ marginTop: 10, width: "100%", background: "var(--ond)", color: "var(--ink)" }} onClick={() => marcar(c.id, "firmada")}><span>Firmar certificación</span><span>✓</span></button>}
        </div>
      ))}
    </Rol>
  );
}
