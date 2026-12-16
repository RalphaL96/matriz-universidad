"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ObraCard from "@/components/ObraCard";
import { FACULTADES, fac, tecnicaDe, type Obra } from "@/lib/data";

// Obra (S06): filtros por facultad, carrera, técnica, año y disponibilidad, guardados en la
// dirección para compartir (principio 6), y vista en cuadrícula o en lista.
type F = { facultad: string; carrera: string; tecnica: string; anio: string; disponible: string; vista: string };
const VACIO: F = { facultad: "", carrera: "", tecnica: "", anio: "", disponible: "", vista: "" };

export default function Filtro({ obras }: { obras: Obra[] }) {
  const [f, setF] = useState<F>(VACIO);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setF(Object.fromEntries(Object.keys(VACIO).map((k) => [k, q.get(k) ?? ""])) as F);
  }, []);
  const set = (k: keyof F, v: string) => {
    const n = { ...f, [k]: f[k] === v ? "" : v, ...(k === "facultad" ? { carrera: "" } : {}) };
    setF(n);
    const q = new URLSearchParams(Object.entries(n).filter(([, x]) => x));
    window.history.replaceState(null, "", q.size ? `?${q}` : window.location.pathname);
  };
  const carreras = useMemo(() => [...new Set(obras.filter((o) => !f.facultad || o.facultad === f.facultad).map((o) => o.carrera))], [obras, f.facultad]);
  const tecnicas = useMemo(() => [...new Set(obras.map(tecnicaDe).filter(Boolean))], [obras]);
  const anios = useMemo(() => [...new Set(obras.map((o) => String(o.anio)))], [obras]);
  const list = obras.filter((o) => (!f.facultad || o.facultad === f.facultad) && (!f.carrera || o.carrera === f.carrera) && (!f.tecnica || tecnicaDe(o) === f.tecnica) && (!f.anio || String(o.anio) === f.anio) && (!f.disponible || o.disponible));
  const activos = Object.entries(f).filter(([k, v]) => v && k !== "vista").length;
  const fila = (t: string, k: keyof F, ops: [string, string, string?][]) => (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(100px, 140px) 1fr", gap: 12, alignItems: "start", borderTop: "1px solid var(--ink)", padding: "12px 0" }}>
      <span className="mo mut" style={{ paddingTop: 10 }}>{t}</span>
      <div className="chips" role="group" aria-label={`Filtrar por ${t.toLowerCase()}`}>
        {ops.map(([v, l, c]) => <button key={v} className="chip" aria-pressed={f[k] === v} onClick={() => set(k, v)}>{c && <span className="sq" style={{ background: c }} />}{l}</button>)}
      </div>
    </div>
  );
  return (
    <>
      <div style={{ margin: "36px 0 32px" }}>
        {fila("Facultad", "facultad", FACULTADES.map((x) => [x.id, x.nombre, x.color]))}
        {fila("Carrera", "carrera", carreras.map((c) => [c, c]))}
        {fila("Técnica", "tecnica", tecnicas.map((c) => [c, c]))}
        {fila("Año", "anio", anios.map((c) => [c, `Tiraje ${c}`]))}
        {fila("Autor", "disponible", [["1", "Disponible para encargos"]])}
        <div style={{ borderTop: "1px solid var(--ink)", paddingTop: 12, display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between", alignItems: "center" }}>
          <p className="mo" aria-live="polite">{list.length} {list.length === 1 ? "obra" : "obras"}{activos ? ` · ${activos} ${activos === 1 ? "filtro" : "filtros"}` : ""}{activos > 0 && <button className="mo mut" style={{ marginLeft: 16, textDecoration: "underline" }} onClick={() => { setF({ ...VACIO, vista: f.vista }); window.history.replaceState(null, "", f.vista ? `?vista=${f.vista}` : window.location.pathname); }}>Quitar filtros</button>}</p>
          <div className="chips" role="group" aria-label="Vista">
            <button className="chip" aria-pressed={f.vista !== "lista"} onClick={() => set("vista", "")}>Cuadrícula</button>
            <button className="chip" aria-pressed={f.vista === "lista"} onClick={() => set("vista", "lista")}>Lista</button>
          </div>
        </div>
      </div>
      {f.vista === "lista" ? (
        <div>
          {list.map((o) => {
            const x = fac(o.facultad)!;
            return (
              <Link key={o.slug} href={`/obra/${o.slug}`} style={{ display: "grid", gridTemplateColumns: "12px minmax(200px, 2fr) 1fr 1fr 60px", gap: 16, alignItems: "center", borderTop: "1px solid var(--ink)", minHeight: 72 }}>
                <span className="sq" style={{ background: x.color }} />
                <span className="sc" style={{ fontSize: 26 }}>{o.titulo}</span>
                <span style={{ fontSize: 15 }}>{o.alumno}</span>
                <span className="mo mut hide-m">{o.carrera}</span>
                <span className="mo">{o.anio}</span>
              </Link>
            );
          })}
          <div style={{ borderTop: "1px solid var(--ink)" }} />
        </div>
      ) : (
        <div className="grid3" style={{ rowGap: 56 }}>{list.map((o) => <ObraCard key={o.slug} o={o} />)}</div>
      )}
      {list.length === 0 && <p className="lead">Ninguna obra cumple todos estos filtros. Quita uno para ver más.</p>}
    </>
  );
}
