"use client";
import { useState } from "react";
const DIAS = ["Martes 19 ene · 10:00", "Jueves 21 ene · 15:00", "Sábado 23 ene · 10:00", "Martes 26 ene · 10:00"];
export default function Visita() {
  const [d, setD] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  if (ok) return <p className="mo" style={{ marginTop: 28, fontSize: 14 }}>Visita apartada: {d}. Te esperamos en el Ágora.</p>;
  return (
    <div style={{ marginTop: 28 }}>
      <div role="radiogroup" aria-label="Fecha de la visita" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {DIAS.map((x) => (
          <button key={x} role="radio" aria-checked={d === x} className="mo" onClick={() => setD(x)}
            style={{ padding: "12px 14px", border: "1px solid #fff", background: d === x ? "#fff" : "transparent", color: d === x ? "var(--ink)" : "#fff" }}>{x}</button>
        ))}
      </div>
      <button className="btn btn-paper" style={{ marginTop: 16, opacity: d ? 1 : 0.4 }} disabled={!d} onClick={() => setOk(true)}>Apartar visita →</button>
    </div>
  );
}
