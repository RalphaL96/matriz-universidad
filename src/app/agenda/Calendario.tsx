"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fac, type Evento } from "@/lib/data";

export default function Calendario({ eventos }: { eventos: Evento[] }) {
  const [sala, setSala] = useState(""); const [tipo, setTipo] = useState("");
  useEffect(() => { const q = new URLSearchParams(window.location.search); setSala(q.get("sala") ?? ""); setTipo(q.get("tipo") ?? ""); }, []);
  const set = (k: "sala" | "tipo", v: string) => {
    const n = { sala, tipo, [k]: (k === "sala" ? sala : tipo) === v ? "" : v };
    setSala(n.sala); setTipo(n.tipo);
    const q = new URLSearchParams(Object.entries(n).filter(([, x]) => x));
    window.history.replaceState(null, "", q.size ? `?${q}` : window.location.pathname);
  };
  const salas = [...new Set(eventos.map((e) => e.sala))]; const tipos = [...new Set(eventos.map((e) => e.tipo))];
  const list = eventos.filter((e) => (!sala || e.sala === sala) && (!tipo || e.tipo === tipo));
  return (
    <>
      <div style={{ display: "grid", gap: 12, marginBottom: 32 }}>
        <div className="chips" role="group" aria-label="Sala"><span className="mo mut" style={{ width: 80, paddingTop: 10 }}>Sala</span>{salas.map((x) => <button key={x} className="chip" aria-pressed={sala === x} onClick={() => set("sala", x)}>{x}</button>)}</div>
        <div className="chips" role="group" aria-label="Tipo"><span className="mo mut" style={{ width: 80, paddingTop: 10 }}>Tipo</span>{tipos.map((x) => <button key={x} className="chip" aria-pressed={tipo === x} onClick={() => set("tipo", x)}>{x}</button>)}</div>
      </div>
      {list.map((e) => {
        const f = fac(e.fac)!;
        return (
          <Link key={e.slug} href={`/agenda/${e.slug}`} style={{ display: "grid", gridTemplateColumns: "120px minmax(140px, 200px) 1fr minmax(120px, 220px)", gap: 16, alignItems: "center", borderTop: "1px solid var(--ink)", minHeight: 104 }}>
            <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}><span className="sa" style={{ fontSize: 52 }}>{e.dia}</span><span className="mo">{e.mes}</span></span>
            <span className="mo mut" style={{ display: "flex", gap: 8, alignItems: "center" }}><span className="sq" style={{ background: f.color }} />{e.tipo}</span>
            <h2 className="sc" style={{ fontSize: 32 }}>{e.titulo}</h2>
            <span className="mo">{e.hora} · {e.sala}<br /><span className="mut">{e.libres} cupos · Reservar →</span></span>
          </Link>
        );
      })}
      {list.length === 0 && <p className="lead" style={{ borderTop: "1px solid var(--ink)", paddingTop: 16 }}>No hay eventos con estos filtros este mes.</p>}
      <div style={{ borderTop: "1px solid var(--ink)" }} />
    </>
  );
}
