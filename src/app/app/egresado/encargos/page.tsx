"use client";
import Rol from "../../Rol";
import { useLocal } from "@/lib/store";
import { APP, sonar } from "@/lib/sonar";
import { ENCARGOS } from "@/lib/portales";

// Encargos: lo que las empresas piden por vinculación. Aceptar abre la conversación; nadie ve tus datos
// hasta que aceptas.
export default function Encargos() {
  const [resp, setResp] = useLocal<Record<string, string>>("um-egr-encargos", {});
  return (
    <Rol rol="Egresada · Encargos" color="var(--cod)">
      <h1 className="sa" style={{ fontSize: 40, marginTop: 8 }}>Encargos</h1>
      <p style={{ fontSize: 14, color: "var(--body)", marginTop: 6 }}>Llegan por la oficina de vinculación. Tus datos se comparten solo si aceptas.</p>
      {ENCARGOS.map((e) => (
        <article key={e.id} style={{ borderTop: "1px solid var(--ink)", padding: "14px 0", marginTop: 12 }}>
          <p className="mo mut" style={{ fontSize: 10 }}>{e.tipo} · {e.fecha}</p>
          <p className="sc" style={{ fontSize: 24, marginTop: 4 }}>{e.de}</p>
          <p style={{ fontSize: 15, marginTop: 6 }}>{e.msg}</p>
          <p className="mo" style={{ fontSize: 10.5, marginTop: 8 }}>Presupuesto · {e.presupuesto}</p>
          {resp[e.id] ? (
            <p className="mo" style={{ fontSize: 10.5, marginTop: 10, borderLeft: "3px solid var(--cod)", paddingLeft: 8 }}>{resp[e.id] === "si" ? "Aceptado · vinculación te pone en contacto en 48 h" : "Declinado · se lo avisamos con amabilidad"}</p>
          ) : (
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button className="btn btn-ink" style={{ flex: 1, padding: "10px 12px" }} onClick={() => { setResp({ ...resp, [e.id]: "si" }); sonar(APP.aviso); }}>Me interesa</button>
              <button className="btn btn-line" style={{ flex: 1, padding: "10px 12px" }} onClick={() => { setResp({ ...resp, [e.id]: "no" }); sonar(APP.aviso); }}>Ahora no</button>
            </div>
          )}
        </article>
      ))}
    </Rol>
  );
}
