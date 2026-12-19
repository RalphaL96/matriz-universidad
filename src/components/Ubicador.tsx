"use client";
// Ubica tu clase: lo mismo que hacen los tótems y la app, en la web.
// Buscas por carnet, nombre, clase o sala, eliges por dónde entras y el mapa 3D dibuja la ruta.
import { useMemo, useState } from "react";
import Link from "next/link";
import Mapa3D from "@/components/Mapa3D";
import Icon from "@/components/Icon";
import { ALUMNOS, COLOR, FACN, ORDEN, SALAS, TOTEMS, ruta as calcular, sala } from "@/lib/mapa";

const destinos = SALAS.filter((s) => s.k !== "serv" && s.k !== "ext");
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const ENTRADAS = [
  { id: "PB-O", t: "Por el Ágora (planta baja)" },
  { id: "S1-O", t: "Desde el metro (sótano)" },
];

export default function Ubicador() {
  const [q, setQ] = useState("");
  const [alumnoId, setAlumnoId] = useState<string | null>(null);
  const [dest, setDest] = useState<string | null>(null);
  const [desde, setDesde] = useState("PB-O");
  const [acc, setAcc] = useState(false);

  const al = alumnoId ? ALUMNOS.find((a) => a.id === alumnoId) ?? null : null;
  const R = useMemo(() => (dest ? calcular(desde, dest, acc) : null), [desde, dest, acc]);
  const S = dest ? sala(dest) : undefined;

  const hallados = useMemo(() => {
    const t = norm(q.trim());
    if (t.length < 2) return { alumnos: [], salas: [] };
    return {
      alumnos: ALUMNOS.filter((a) => [a.id, a.nombre, a.clase, a.carrera].some((x) => norm(x).includes(t))).slice(0, 4),
      salas: destinos.filter((s) => [s.c ?? "", s.nombre].some((x) => norm(x).includes(t))).slice(0, 5),
    };
  }, [q]);

  const elegirAlumno = (id: string) => {
    const a = ALUMNOS.find((x) => x.id === id)!;
    setAlumnoId(a.id); setDest(a.sala); setAcc(!!a.accesible); setQ("");
  };
  const elegirSala = (c: string) => { setAlumnoId(null); setDest(c); setQ(""); };

  return (
    <div className="ubicador">
      <div>
        <label className="mo" style={{ display: "block", fontSize: 11 }}>Busca por carnet, nombre, clase o sala
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="UM-21-0417, Serigrafía, PIG-101…" style={{ display: "block", width: "100%", marginTop: 8, padding: 14, border: "1px solid var(--ink)", background: "transparent", font: "16px Geist", color: "var(--ink)" }} />
        </label>
        {(hallados.alumnos.length > 0 || hallados.salas.length > 0) && (
          <ul style={{ listStyle: "none", border: "1px solid var(--ink)", borderTop: 0 }}>
            {hallados.alumnos.map((a) => (
              <li key={a.id}><button onClick={() => elegirAlumno(a.id)} style={{ display: "grid", gridTemplateColumns: "10px 1fr", gap: 12, alignItems: "center", width: "100%", textAlign: "left", padding: "10px 14px", borderTop: "1px solid #0e0e1322" }}>
                <span style={{ width: 10, height: 10, background: COLOR[a.tec] }} /><span><span style={{ fontSize: 15 }}>{a.clase}</span><br /><span className="mo mut" style={{ fontSize: 10.5 }}>{a.nombre} · {a.id} · {a.hora}</span></span>
              </button></li>
            ))}
            {hallados.salas.map((s) => (
              <li key={s.c}><button onClick={() => elegirSala(s.c!)} style={{ display: "grid", gridTemplateColumns: "10px 1fr", gap: 12, alignItems: "center", width: "100%", textAlign: "left", padding: "10px 14px", borderTop: "1px solid #0e0e1322" }}>
                <span style={{ width: 10, height: 10, background: s.f ? COLOR[s.f] : "#9A968F" }} /><span><span style={{ fontSize: 15 }}>{s.nombre}</span><br /><span className="mo mut" style={{ fontSize: 10.5 }}>{s.c} · nivel {s.lv}</span></span>
              </button></li>
            ))}
          </ul>
        )}

        <p className="mo mut" style={{ fontSize: 10.5, marginTop: 16 }}>Prueba con un alumno de ejemplo</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
          {ALUMNOS.map((a) => (
            <button key={a.id} onClick={() => elegirAlumno(a.id)} className="chip" aria-pressed={alumnoId === a.id}>{a.nombre.split(" ")[0]} · {FACN[a.tec]}</button>
          ))}
        </div>

        <label className="mo" style={{ display: "block", fontSize: 11, marginTop: 20 }}>O elige la sala
          <select value={dest ?? ""} onChange={(e) => e.target.value && elegirSala(e.target.value)} style={{ display: "block", width: "100%", marginTop: 8, padding: 12, border: "1px solid var(--ink)", background: "transparent", font: "15px Geist", color: "var(--ink)" }}>
            <option value="">Nivel y sala</option>
            {ORDEN.map((lv) => (
              <optgroup key={lv} label={lv}>{destinos.filter((s) => s.lv === lv).map((s) => <option key={s.c} value={s.c!}>{s.c} · {s.nombre}</option>)}</optgroup>
            ))}
          </select>
        </label>

        <label className="mo" style={{ display: "block", fontSize: 11, marginTop: 16 }}>¿Dónde estás?
          <select value={desde} onChange={(e) => setDesde(e.target.value)} style={{ display: "block", width: "100%", marginTop: 8, padding: 12, border: "1px solid var(--ink)", background: "transparent", font: "15px Geist", color: "var(--ink)" }}>
            {ENTRADAS.map((x) => <option key={x.id} value={x.id}>{x.t}</option>)}
            <optgroup label="Junto a un tótem">
              {TOTEMS.filter((t) => !ENTRADAS.some((x) => x.id === t.id)).map((t) => <option key={t.id} value={t.id}>{t.lv} · núcleo {t.nucleo === "O" ? "oeste" : "este"}</option>)}
            </optgroup>
          </select>
        </label>
        <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid var(--ink)", padding: "10px 12px", marginTop: 12 }}>
          <span style={{ fontSize: 14 }}>Ruta accesible (ascensor)</span>
          <input type="checkbox" checked={acc} onChange={(e) => setAcc(e.target.checked)} style={{ width: 22, height: 22, accentColor: "#f644b9" }} />
        </label>
      </div>

      <div>
        <div style={{ height: "min(70vh, 560px)", background: "var(--ink)" }}>
          <Mapa3D ruta={R?.ok ? R : null} totemId={desde} escala={1.4} />
        </div>
        {!dest ? (
          <p className="mo mut" style={{ fontSize: 11, marginTop: 12 }}>Elige una clase o una sala para ver la ruta.</p>
        ) : R?.ok ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 16 }}>
              <span style={{ width: 14, height: 14, background: S?.f ? COLOR[S.f] : "#9A968F" }} />
              <p className="sc" style={{ fontSize: 28 }}>{al ? al.clase : S?.nombre}</p>
            </div>
            <p className="mo mut" style={{ fontSize: 11, marginTop: 6 }}>{al ? `${al.hora} · ${al.prof} · ` : ""}{dest} · {S?.nombre} · nivel {S?.lv} · {R.min} min · {Math.round(R.metros)} m</p>
            <ol style={{ listStyle: "none", marginTop: 12 }}>
              {R.pasos.map((p, i) => (
                <li key={i} style={{ display: "grid", gridTemplateColumns: "30px 1fr", alignItems: "center", borderTop: "1px solid var(--ink)", padding: "10px 0" }}>
                  <Icon code={p.ic} size={16} /><span><span style={{ fontSize: 15 }}>{p.t}</span><br /><span className="mo mut" style={{ fontSize: 10.5 }}>{p.d}</span></span>
                </li>
              ))}
            </ol>
            <p className="mo" style={{ fontSize: 11, marginTop: 14, borderTop: "1px solid var(--ink)", paddingTop: 12 }}>En el edificio, acerca tu carnet a cualquier tótem o abre <Link href="/app/ruta" style={{ textDecoration: "underline" }}>Cómo llegar</Link> en la app.</p>
          </>
        ) : (
          <p style={{ marginTop: 12 }}>No encontramos una ruta a esa sala desde aquí. Pregunta en recepción, PB.</p>
        )}
      </div>
    </div>
  );
}
