"use client";
import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { FACULTADES } from "@/lib/data";

type Piso = { id: string; color: string; salas: string[] };
const PISOS: Piso[] = [
  { id: "−1", color: "#9a968f", salas: ["Caja Negra", "Vestíbulo metro", "Control", "Depósito", "Camerinos", "Sala técnica"] },
  { id: "PB", color: "#9a968f", salas: ["Comedor", "Galería", "Recepción", "Tienda UM", "Biblioteca", "Auditorio"] },
  ...FACULTADES.map((f) => ({ id: String(f.piso), color: f.color, salas: [...f.maquinas.map((m) => m.nombre), "Aula"] })),
];
const R = [[10, 10, 110, 90], [124, 10, 90, 90], [218, 10, 122, 90], [10, 196, 90, 104], [104, 196, 110, 104], [218, 196, 122, 104]];

export default function Edificio() {
  const [piso, setPiso] = useState("1");
  const [dest, setDest] = useState(0);
  const [acc, setAcc] = useState(true);
  const P = PISOS.find((p) => p.id === piso)!;
  const [x, y, w, h] = R[dest];
  const door = { x: x + w / 2, y: y < 100 ? y + h : y };
  const core = acc ? { x: 300, y: 148 } : { x: 40, y: 148 };
  const route = `M${core.x} ${core.y} H${door.x} V${door.y + (y < 100 ? 6 : -6)}`;
  const metros = Math.round(Math.abs(core.x - door.x) / 2.4 + 12);
  const code = (i: number) => `P${piso === "PB" ? "B" : piso === "−1" ? "S" : piso}-${String(i + 1).padStart(2, "0")}`;
  return (
    <main style={{ padding: "52px 20px 24px" }}>
      <h1 className="sa" style={{ fontSize: 40 }}>Edificio</h1>
      <Link href="/app/ruta" className="btn btn-ink" style={{ width: "100%", marginTop: 14 }}><span>Ir a mi próxima clase · mapa 3D</span><span>→</span></Link>
      <Link href="/edificio/ar" className="btn" style={{ width: "100%", marginTop: 8, border: "1px solid var(--ink)" }}><span>Maqueta en realidad aumentada</span><span>→</span></Link>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 14 }}>Ir a · {P.salas[dest]} {code(dest)}</p>
      <div role="tablist" aria-label="Piso" style={{ display: "flex", border: "1px solid var(--ink)", marginTop: 14 }}>
        {PISOS.map((p) => (
          <button key={p.id} role="tab" aria-selected={piso === p.id} onClick={() => { setPiso(p.id); setDest(0); }} className="mo"
            style={{ flex: 1, padding: "8px 0 9px", background: piso === p.id ? "var(--ink)" : "transparent", color: piso === p.id ? "#fff" : "var(--ink)" }}>
            <span style={{ display: "block", height: 3, background: p.color, margin: "0 6px 6px" }} /><span style={{ fontSize: 11 }}>{p.id}</span>
          </button>
        ))}
      </div>
      <svg viewBox="0 0 350 310" style={{ width: "100%", marginTop: 14, fontFamily: "Geist" }} role="img" aria-label={`Plano del piso ${piso} con la ruta a ${P.salas[dest]}`}>
        <rect x="0" y="0" width="350" height="310" fill="none" stroke="var(--ink)" strokeWidth="2" />
        {R.map(([rx, ry, rw, rh], i) => (
          <g key={i} onClick={() => setDest(i)} style={{ cursor: "pointer" }}>
            <rect x={rx} y={ry} width={rw} height={rh} fill={i === dest ? "#fff" : "transparent"} stroke="var(--ink)" strokeWidth="1.2" />
            <text x={rx + 6} y={ry + 16} fontFamily="Geist Mono" fontSize="8.5" fill="var(--ink)">{code(i)}</text>
            <text x={rx + 6} y={ry + 29} fontSize="10" fill="var(--ink)">{P.salas[i].length > 16 ? P.salas[i].slice(0, 15) + "…" : P.salas[i]}</text>
          </g>
        ))}
        <rect x="300" y="120" width="40" height="56" fill="var(--ink)" /><text x="306" y="134" fontFamily="Geist Mono" fontSize="8" fill="#fff">ASC</text>
        <rect x="10" y="120" width="40" height="56" fill="none" stroke="var(--ink)" />{[0, 1, 2, 3, 4, 5].map((k) => <line key={k} x1="10" x2="50" y1={124 + k * 9} y2={124 + k * 9} stroke="var(--ink)" strokeWidth=".8" />)}
        <path d={route} fill="none" stroke={P.color} strokeWidth="5" />
        <circle cx={core.x} cy={core.y} r="7" fill="var(--ink)" stroke={P.color} strokeWidth="3" />
        <path d={y < 100 ? `M${door.x - 8} ${door.y + 8} L${door.x} ${door.y - 4} L${door.x + 8} ${door.y + 8}` : `M${door.x - 8} ${door.y - 8} L${door.x} ${door.y + 4} L${door.x + 8} ${door.y - 8}`} fill={P.color} />
      </svg>
      <div className="mo" style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginTop: 8 }}>
        <span style={{ display: "flex", gap: 6, alignItems: "center" }}><span style={{ width: 18, height: 4, background: P.color }} />sigue la línea del piso</span>
        <span>{Math.max(1, Math.round(metros / 70))} min · {metros} m</span>
      </div>
      <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid var(--ink)", padding: "10px 12px", marginTop: 12 }}>
        <span style={{ fontSize: 14 }}>Ruta accesible (ascensor)</span>
        <input type="checkbox" checked={acc} onChange={(e) => setAcc(e.target.checked)} style={{ width: 22, height: 22, accentColor: "#f644b9" }} />
      </label>
      <Link href="/app/biblioteca" className="btn btn-ink" style={{ width: "100%", marginTop: 16 }}><span>Buscar un libro en la biblioteca</span><span>→</span></Link>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 20 }}>Llegar</p>
      {[["CI-13", "Metro", "acceso nivel −1"], ["CI-11", "Autobús", "bahía norte · 4 min"], ["CI-12", "Cola entre alumnos", "3 salen a las 17:00"]].map(([c, a, b]) => (
        <div key={a} style={{ display: "grid", gridTemplateColumns: "28px 1fr auto", alignItems: "center", borderTop: "1px solid var(--ink)", padding: "9px 0", marginTop: a === "Metro" ? 6 : 0 }}>
          <Icon code={c} size={16} /><span style={{ fontSize: 14 }}>{a}</span><span className="mo mut" style={{ fontSize: 9.5 }}>{b}</span>
        </div>
      ))}
      <div style={{ borderTop: "1px solid var(--ink)" }} />
    </main>
  );
}
