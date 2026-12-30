"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Rol from "../../Rol";
import { useLocal } from "@/lib/store";
import { APP, entrega, sonar } from "@/lib/sonar";
import { POR_CRITICAR, ETIQUETAS_CRITICA, type PorCriticar } from "@/lib/portales";

type Critica = { texto: string; tags: string[]; accion: "critica" | "otra" | "tiraje"; fecha: string };
const ACCION = { critica: "Crítica enviada", otra: "Pediste otra prueba", tiraje: "Tiraje aprobado · publicado en Obra" };

// Pruebas: la cola de la bitácora de sus alumnos. Criticar, pedir otra prueba o aprobar el tiraje.
export default function DocentePruebas() {
  const [hechas, setHechas] = useLocal<Record<string, Critica>>("um-doc-criticas", {});
  const [filtro, setFiltro] = useState<"pend" | "tiraje" | "hechas">("pend");
  const [sel, setSel] = useState<PorCriticar | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("f") === "tiraje") setFiltro("tiraje");
    const p = q.get("p"); if (p) setSel(POR_CRITICAR.find((x) => x.id === p) ?? null); // ?p=<id> abre la crítica (capturas del manual)
  }, []);
  const lista = POR_CRITICAR.filter((p) => filtro === "hechas" ? hechas[p.id] : !hechas[p.id] && (filtro === "pend" || p.tiraje));
  if (sel) return <Detalle p={sel} hecha={hechas[sel.id]} volver={() => setSel(null)} guardar={(c) => { setHechas({ ...hechas, [sel.id]: c }); }} />;
  return (
    <Rol rol="Docente · Pruebas" color="var(--ond)">
      <h1 className="sa" style={{ fontSize: 40, marginTop: 8 }}>Pruebas</h1>
      <div role="tablist" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", marginTop: 14, border: "1px solid var(--ink)" }}>
        {([["pend", "Por criticar"], ["tiraje", "Tirajes"], ["hechas", "Hechas"]] as const).map(([k, t]) => (
          <button key={k} role="tab" aria-selected={filtro === k} className="mo" onClick={() => setFiltro(k)} style={{ padding: "10px 4px", fontSize: 10.5, background: filtro === k ? "var(--ink)" : "transparent", color: filtro === k ? "#fff" : "var(--ink)" }}>{t}</button>
        ))}
      </div>
      {lista.length === 0 && <p style={{ marginTop: 24, fontSize: 15 }}>{filtro === "hechas" ? "Todavía no has criticado ninguna prueba hoy." : "No queda nada por revisar. Buen trabajo."}</p>}
      <ul style={{ listStyle: "none", marginTop: 12 }}>
        {lista.map((p) => (
          <li key={p.id}>
            <button onClick={() => setSel(p)} style={{ width: "100%", textAlign: "left", display: "grid", gridTemplateColumns: "84px 1fr", gap: 12, padding: "12px 0", borderTop: "1px solid #0e0e1326" }}>
              <span style={{ aspectRatio: "3/4", background: `url(${p.img}) center/contain no-repeat var(--paper-2)`, display: "block" }} role="img" aria-label={`Prueba ${p.prueba}`} />
              <span>
                <span className="mo mut" style={{ fontSize: 10, display: "block" }}>P{String(p.prueba).padStart(2, "0")} · {p.fecha}{p.tiraje ? " · tiraje" : ""}</span>
                <span className="sc" style={{ fontSize: 22, display: "block", marginTop: 4 }}>{p.obra}</span>
                <span style={{ fontSize: 14, display: "block", marginTop: 2 }}>{p.alumno}</span>
                {hechas[p.id] ? <span className="mo" style={{ fontSize: 10, display: "block", marginTop: 6, color: "var(--ond)" }}>{ACCION[hechas[p.id].accion]}</span>
                  : <span className="mut" style={{ fontSize: 13, display: "block", marginTop: 6 }}>«{p.nota}»</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Rol>
  );
}

function Detalle({ p, hecha, volver, guardar }: { p: PorCriticar; hecha?: Critica; volver: () => void; guardar: (c: Critica) => void }) {
  const [texto, setTexto] = useState(hecha?.texto ?? "");
  const [tags, setTags] = useState<string[]>(hecha?.tags ?? []);
  const fin = (accion: Critica["accion"]) => { guardar({ texto, tags, accion, fecha: new Date().toISOString() }); sonar(accion === "tiraje" ? entrega("pigmento") : APP.aviso); }; // sus alumnos son de Pigmento
  return (
    <main style={{ paddingBottom: 24 }}>
      <div style={{ position: "relative", background: "var(--ink)" }}>
        <div style={{ aspectRatio: "4/5", background: `url(${p.img}) center/contain no-repeat` }} role="img" aria-label={`Prueba ${p.prueba} de ${p.obra}`} />
        <button onClick={volver} className="mo" style={{ position: "absolute", top: 48, left: 16, background: "#fff", padding: "8px 12px", fontSize: 11 }}>← Pruebas</button>
      </div>
      <div style={{ padding: "16px 20px" }}>
        <p className="mo mut" style={{ fontSize: 10.5 }}>P{String(p.prueba).padStart(2, "0")} · {p.alumno} · {p.fecha}</p>
        <h1 className="sc" style={{ fontSize: 30, marginTop: 6 }}>{p.obra}</h1>
        <p style={{ fontSize: 15, marginTop: 8 }}>«{p.nota}»</p>
        {p.anterior && <p className="mut" style={{ fontSize: 13.5, marginTop: 10, borderLeft: "3px solid var(--ond)", paddingLeft: 10 }}>Tu crítica anterior: {p.anterior}</p>}

        {hecha ? (
          <div style={{ marginTop: 20, borderTop: "3px solid var(--ond)", paddingTop: 12 }}>
            <p className="mo" style={{ fontSize: 11 }}>{ACCION[hecha.accion]}</p>
            {hecha.texto && <p style={{ fontSize: 15, marginTop: 8 }}>{hecha.texto}</p>}
            {hecha.accion === "tiraje" && p.slug && <Link href={`/obra/${p.slug}`} className="btn btn-ink" style={{ marginTop: 14, width: "100%" }}><span>Ver la obra publicada</span><span>→</span></Link>}
          </div>
        ) : (
          <>
            <p className="mo mut" style={{ fontSize: 10.5, marginTop: 20 }}>Sobre qué hablas</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {ETIQUETAS_CRITICA.map((t) => {
                const on = tags.includes(t);
                return <button key={t} aria-pressed={on} className="mo" onClick={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])} style={{ fontSize: 10.5, padding: "7px 10px", border: "1px solid var(--ink)", background: on ? "var(--ink)" : "transparent", color: on ? "#fff" : "var(--ink)" }}>{t}</button>;
              })}
            </div>
            <label className="mo mut" htmlFor="critica" style={{ fontSize: 10.5, display: "block", marginTop: 16 }}>Tu crítica</label>
            <textarea id="critica" value={texto} onChange={(e) => setTexto(e.target.value)} rows={4} placeholder="Qué funciona, qué falta y qué probar en la siguiente."
              style={{ width: "100%", marginTop: 6, border: "1px solid var(--ink)", padding: 10, fontSize: 15, fontFamily: "inherit", background: "transparent" }} />
            <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
              {p.tiraje && <button className="btn" style={{ background: "var(--ond)", color: "var(--ink)" }} onClick={() => fin("tiraje")}><span>Aprobar tiraje y publicar</span><span>→</span></button>}
              <button className="btn btn-ink" disabled={!texto.trim()} onClick={() => fin("critica")}><span>Enviar crítica</span><span>→</span></button>
              <button className="btn btn-line" onClick={() => fin("otra")}><span>Pedir otra prueba</span><span>↺</span></button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
