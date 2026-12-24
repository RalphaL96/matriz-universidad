"use client";
import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { COLOR, FACN, LV, NUCLEOS, ORDEN, POZO, SALAS, TRAMOS, nivel, ruta } from "@/lib/mapa";

// Plano real de cada nivel (niveles.json, sacado de zones.py), en metros y con el norte arriba.
const GRIS = "#9a968f";
const INICIO: Record<string, string> = { S1: "S1-02", PB: "PB-01" };

// Desde el ascensor más cercano o, sin ruta accesible, desde la escalera abierta que llega a este nivel.
function camino(lv: string, code: string, acc: boolean) {
  const antes = ORDEN[ORDEN.indexOf(lv) - 1];
  if (!acc && antes && TRAMOS.some((t) => t.a === antes && t.b === lv)) {
    const r = ruta(`${antes}-O`, code);
    const fin = r.tramos[r.tramos.length - 1];
    if (r.via === "escalera" && fin && "pts" in fin) return fin.pts;
  }
  const rs = (["O", "E"] as const).map((k) => ruta(`${lv}-${k}`, code, true)).filter((r) => r.ok).sort((a, b) => a.metros - b.metros);
  const t = rs[0]?.tramos[0];
  return t && "pts" in t ? t.pts : [];
}

export default function Edificio() {
  const [piso, setPiso] = useState("N1");
  const [dest, setDest] = useState("PIG-101");
  const [acc, setAcc] = useState(true);
  const L = nivel(piso);
  const salas = SALAS.filter((s) => s.lv === piso);
  const S = salas.find((s) => s.c === dest)!;
  const color = S.f ? COLOR[S.f] : L.fac ? COLOR[L.fac] : GRIS;
  const pts = camino(piso, dest, acc);
  const metros = Math.round(pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0));
  const rs = [...L.foot, ...L.rooms.filter((r) => r.c).map((r) => r.r)];
  const x0 = Math.min(...rs.map((r) => r[0])) - 2, x1 = Math.max(...rs.map((r) => r[2])) + 2, y0 = Math.min(...rs.map((r) => r[1])) - 2, y1 = Math.max(...rs.map((r) => r[3])) + 2;
  const u = (x1 - x0) / 350; // un punto de pantalla, en metros
  const caja = (r: number[]) => ({ x: r[0], y: -r[3], width: r[2] - r[0], height: r[3] - r[1] });
  const A = pts[0], B = pts[pts.length - 1];
  const ir = (id: string) => { setPiso(id); setDest(INICIO[id] ?? SALAS.find((s) => s.lv === id)!.c!); };
  return (
    <main style={{ padding: "52px 20px 24px" }}>
      <h1 className="sa" style={{ fontSize: 40 }}>Edificio</h1>
      <Link href="/app/ruta" className="btn btn-ink" style={{ width: "100%", marginTop: 14 }}><span>Ir a mi próxima clase · mapa 3D</span><span>→</span></Link>
      <Link href="/edificio/ar" className="btn" style={{ width: "100%", marginTop: 8, border: "1px solid var(--ink)" }}><span>Maqueta en realidad aumentada</span><span>→</span></Link>
      <div role="tablist" aria-label="Nivel" style={{ display: "flex", border: "1px solid var(--ink)", marginTop: 14 }}>
        {LV.map((p) => (
          <button key={p.id} role="tab" aria-selected={piso === p.id} onClick={() => ir(p.id)} className="mo"
            style={{ flex: 1, padding: "8px 0 9px", letterSpacing: 0, background: piso === p.id ? "var(--ink)" : "transparent", color: piso === p.id ? "#fff" : "var(--ink)" }}>
            <span style={{ display: "block", height: 3, background: p.fac ? COLOR[p.fac] : GRIS, margin: "0 5px 6px" }} /><span style={{ fontSize: 11 }}>{p.id}</span>
          </button>
        ))}
      </div>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 14 }}>Nivel {L.id} · {L.t}{L.fac ? ` de ${FACN[L.fac]}` : ""}</p>
      <select aria-label="Ir a" value={dest} onChange={(e) => setDest(e.target.value)} style={{ width: "100%", marginTop: 6, padding: "10px 12px", fontSize: 15, fontFamily: "Geist", border: "1px solid var(--ink)", borderRadius: 0, background: "#fff", color: "var(--ink)" }}>
        {salas.map((s) => <option key={s.c} value={s.c!}>{s.c} · {s.nombre}</option>)}
      </select>
      <svg viewBox={`${x0} ${-y1} ${x1 - x0} ${y1 - y0}`} style={{ width: "100%", marginTop: 14, display: "block" }} role="img" aria-label={`Plano del nivel ${piso} con la ruta a ${S.nombre}`}>
        {L.foot.map((r, i) => <rect key={i} {...caja(r)} fill="var(--paper-2)" />)}
        {salas.map((s) => {
          const w = s.r[2] - s.r[0], h = s.r[3] - s.r[1], on = s.c === dest, vert = h > w * 1.4;
          const t = Math.min(9 * u, (vert ? h : w) / (s.c!.length * 0.66), (vert ? w : h) * 0.8);
          const cx = (s.r[0] + s.r[2]) / 2, cy = -(s.r[1] + s.r[3]) / 2;
          return (
            <g key={s.c} onClick={() => setDest(s.c!)} style={{ cursor: "pointer" }}>
              <rect {...caja(s.r)} fill={on ? color : "var(--paper)"} stroke="var(--ink)" strokeWidth={u} />
              {(on || t > 5.5 * u) && <text x={cx} y={cy} transform={vert ? `rotate(-90 ${cx} ${cy})` : undefined} textAnchor="middle" dominantBaseline="central" fontFamily="Geist Mono" fontSize={on ? Math.max(t, 7 * u) : t} fill="var(--ink)">{s.c}</text>}
            </g>
          );
        })}
        {piso !== "S1" && <rect x={POZO[0]} y={-POZO[3]} width={POZO[2] - POZO[0]} height={POZO[3] - POZO[1]} fill="none" stroke="var(--ink)" strokeWidth={u * 0.7} strokeDasharray={`${3 * u} ${3 * u}`} />}
        {TRAMOS.filter((t) => t.a === piso || t.b === piso).map((t) => {
          const a = Math.min(t.pie, t.top), n = 9, w = Math.abs(t.top - t.pie);
          return <g key={t.n} stroke="var(--ink)" strokeWidth={u * 0.6}>{Array.from({ length: n + 1 }, (_, i) => <line key={i} x1={a + (w * i) / n} x2={a + (w * i) / n} y1={-t.y0} y2={-t.y1} />)}</g>;
        })}
        {[NUCLEOS.O, NUCLEOS.E].map((n) => <g key={n.n}><rect {...caja(n.r)} fill="var(--ink)" /><text x={(n.r[0] + n.r[2]) / 2} y={-(n.r[1] + n.r[3]) / 2} textAnchor="middle" dominantBaseline="central" fontFamily="Geist Mono" fontSize={Math.min(8 * u, 5)} fill="#fff">ASC</text></g>)}
        {A && <>
          <polyline points={pts.map((p) => `${p[0]},${-p[1]}`).join(" ")} fill="none" stroke="var(--ink)" strokeWidth={6 * u} strokeLinejoin="round" />
          <polyline points={pts.map((p) => `${p[0]},${-p[1]}`).join(" ")} fill="none" stroke={color} strokeWidth={4 * u} strokeLinejoin="round" />
          <circle cx={A[0]} cy={-A[1]} r={5 * u} fill="var(--ink)" stroke={color} strokeWidth={2 * u} />
          <circle cx={B[0]} cy={-B[1]} r={4 * u} fill={color} stroke="var(--ink)" strokeWidth={1.5 * u} />
        </>}
      </svg>
      <div className="mo" style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginTop: 8 }}>
        <span style={{ display: "flex", gap: 6, alignItems: "center" }}><span style={{ width: 18, height: 4, background: color }} />sigue la línea del nivel</span>
        <span>{Math.max(1, Math.round(metros / 70))} min · {metros} m</span>
      </div>
      <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid var(--ink)", padding: "10px 12px", marginTop: 12 }}>
        <span style={{ fontSize: 14 }}>Ruta accesible (ascensor)</span>
        <input type="checkbox" checked={acc} onChange={(e) => setAcc(e.target.checked)} style={{ width: 22, height: 22, accentColor: "#f644b9" }} />
      </label>
      <Link href="/app/biblioteca" className="btn btn-ink" style={{ width: "100%", marginTop: 16 }}><span>Buscar un libro en la biblioteca</span><span>→</span></Link>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 20 }}>Llegar</p>
      {[["CI-14", "Metro", "acceso nivel −1"], ["CI-11", "Autobús", "bahía sur · 4 min"], ["CI-12", "Cola entre alumnos", "3 salen a las 17:00"]].map(([c, a, b]) => (
        <div key={a} style={{ display: "grid", gridTemplateColumns: "28px 1fr auto", alignItems: "center", borderTop: "1px solid var(--ink)", padding: "9px 0", marginTop: a === "Metro" ? 6 : 0 }}>
          <Icon code={c} size={16} /><span style={{ fontSize: 14 }}>{a}</span><span className="mo mut" style={{ fontSize: 9.5 }}>{b}</span>
        </div>
      ))}
      <div style={{ borderTop: "1px solid var(--ink)" }} />
    </main>
  );
}
