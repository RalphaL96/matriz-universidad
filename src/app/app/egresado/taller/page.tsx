"use client";
import { useState } from "react";
import Rol from "../../Rol";
import { useLocal } from "@/lib/store";
import { listo, sonar } from "@/lib/sonar";
import { EGRESADA, TALLER_EGRESADO as T } from "@/lib/portales";

type R = { id: string; maq: string; dia: string; horas: number };
const fmt = (n: number) => `$ ${n.toFixed(2).replace(".", ",")}`;

// Taller de los sábados: el egresado conserva sus certificaciones y alquila horas de máquina,
// pagadas con el monedero del carnet.
export default function TallerEgresado() {
  const [maq, setMaq] = useState(T.maquinas[0]);
  const [dia, setDia] = useState(T.dias[0]);
  const [horas, setHoras] = useState(2);
  const [res, setRes] = useLocal<R[]>("um-egr-reservas", []);
  const [saldo, setSaldo] = useLocal<number>("um-egr-saldo", 30);
  const costo = horas * T.precioHora;
  const reservar = () => { if (costo > saldo) return; setSaldo(saldo - costo); setRes([{ id: crypto.randomUUID(), maq, dia, horas }, ...res]); sonar(listo(EGRESADA.fac)); };
  return (
    <Rol rol="Egresada · Taller de los sábados" color="var(--cod)">
      <h1 className="sa" style={{ fontSize: 40, marginTop: 8 }}>Taller</h1>
      <p style={{ fontSize: 14, color: "var(--body)", marginTop: 6 }}>Tus certificaciones siguen vigentes. La hora cuesta {fmt(T.precioHora)} y se paga con tu monedero.</p>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 16 }}>Máquina</p>
      <div style={{ display: "grid", gap: 6, marginTop: 6 }}>
        {T.maquinas.map((m) => <button key={m} aria-pressed={maq === m} onClick={() => setMaq(m)} style={{ textAlign: "left", padding: "10px 12px", border: "1px solid var(--ink)", background: maq === m ? "var(--ink)" : "transparent", color: maq === m ? "#fff" : "var(--ink)", fontSize: 15 }}>{m}</button>)}
      </div>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 16 }}>Sábado</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginTop: 6 }}>
        {T.dias.map((d) => <button key={d} className="mo" aria-pressed={dia === d} onClick={() => setDia(d)} style={{ padding: "10px 4px", fontSize: 10.5, border: "1px solid var(--ink)", background: dia === d ? "var(--ink)" : "transparent", color: dia === d ? "#fff" : "var(--ink)" }}>{d}</button>)}
      </div>
      <label className="mo mut" style={{ fontSize: 10.5, display: "block", marginTop: 16 }}>Horas · {horas}
        <input type="range" min={1} max={6} value={horas} onChange={(e) => setHoras(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--ink)" }} />
      </label>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: "1px solid var(--ink)", paddingTop: 12, marginTop: 12 }}>
        <span className="mo" style={{ fontSize: 11 }}>Total · saldo {fmt(saldo)}</span><span className="sa" style={{ fontSize: 28 }}>{fmt(costo)}</span>
      </div>
      <button className="btn btn-ink" style={{ width: "100%", marginTop: 10 }} disabled={costo > saldo} onClick={reservar}><span>{costo > saldo ? "No te alcanza el saldo" : "Reservar y pagar"}</span><span>→</span></button>
      {res.length > 0 && <p className="mo mut" style={{ fontSize: 10.5, marginTop: 20 }}>Tus reservas</p>}
      {res.map((r) => <p key={r.id} style={{ fontSize: 15, padding: "10px 0", borderTop: "1px solid #0e0e1326" }}>{r.dia} · {r.maq} · {r.horas} h</p>)}
    </Rol>
  );
}
