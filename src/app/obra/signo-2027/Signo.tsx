"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FACULTADES, fac, type FacId } from "@/lib/data";
import { SIGNO_2027, type ObraSigno } from "@/lib/signo2027";

// El UM 2027 interactivo: la tinta del signo es el paspartú y cada celda guarda una obra entera.
// Nada se pone encima de la obra: la selección y el filtro se marcan con un filete sobre la tinta.
export function Credito({ o, grande }: { o: ObraSigno; grande?: boolean }) {
  return (
    <div>
      <p className="mo" style={{ fontSize: grande ? 12 : 11 }}>{o.celda} · {o.autor}</p>
      <p className="sc" style={{ fontSize: grande ? 40 : 28, marginTop: 6, lineHeight: 1.02 }}>{o.titulo}</p>
      <p className="mo" style={{ fontSize: grande ? 12 : 11, marginTop: 8 }}>{o.tecnica} · {o.abrev} · 2027</p>
    </div>
  );
}

export function Pieza({ o, alto }: { o: ObraSigno; alto: string }) {
  // Obra entera sobre campo neutro, nunca recortada.
  return (
    <div style={{ height: alto, background: "#e4e0d8", padding: "6%", boxSizing: "border-box" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/img/signo2027/${o.celda}.jpg`} alt={`${o.titulo}, de ${o.autor}`} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
    </div>
  );
}

export default function Signo() {
  const [sel, setSel] = useState<ObraSigno>(SIGNO_2027[0]);
  const [filtro, setFiltro] = useState<FacId | null>(null);
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    const o = c && SIGNO_2027.find((x) => x.celda === c.toUpperCase()); if (o) setSel(o);
  }, []);
  const elegir = (o: ObraSigno) => { setSel(o); history.replaceState(null, "", `?c=${o.celda}`); };
  const mover = (d: number) => elegir(SIGNO_2027[(sel.n - 1 + d + SIGNO_2027.length) % SIGNO_2027.length]);
  const f = fac(sel.fac)!;

  return (
    <div className="signo27" onKeyDown={(e) => { if (e.key === "ArrowRight") mover(1); if (e.key === "ArrowLeft") mover(-1); }}>
      <div>
        <div role="group" aria-label="UM 2027 con 91 obras" style={{ display: "grid", gridTemplateColumns: "repeat(18, minmax(0, 1fr))", gridTemplateRows: "repeat(9, minmax(0, 1fr))", aspectRatio: "2 / 1", width: "100%" }}>
          {SIGNO_2027.map((o) => {
            const activa = sel.celda === o.celda, marcada = filtro === o.fac;
            return (
              <button key={o.celda} onClick={() => elegir(o)} aria-pressed={activa} aria-label={`${o.celda}: ${o.titulo}, ${o.autor}`}
                className="signo27-celda"
                style={{ gridColumn: o.col + 1, gridRow: o.fila + 1, background: "var(--ink)", padding: "12.5%", display: "grid", placeItems: "center", minWidth: 0, minHeight: 0, overflow: "hidden",
                  boxShadow: activa ? "inset 0 0 0 2px var(--paper)" : marcada ? `inset 0 0 0 2px ${fac(o.fac)!.color}` : "none", opacity: filtro && !marcada ? 0.55 : 1 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/img/signo2027/m/${o.celda}.jpg`} alt="" loading="lazy" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", display: "block" }} />
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 16 }}>
          <button onClick={() => setFiltro(null)} className="mo" style={{ fontSize: 10.5, padding: "7px 12px", border: "1px solid var(--ink)", background: filtro ? "transparent" : "var(--ink)", color: filtro ? "var(--ink)" : "var(--paper)" }}>Las 91</button>
          {FACULTADES.map((x) => {
            const n = SIGNO_2027.filter((o) => o.fac === x.id).length;
            return <button key={x.id} onClick={() => setFiltro(filtro === x.id ? null : x.id)} aria-pressed={filtro === x.id} className="mo"
              style={{ fontSize: 10.5, padding: "7px 12px", border: "1px solid var(--ink)", background: filtro === x.id ? x.color : "transparent" }}>{x.nombre} · {n}</button>;
          })}
        </div>
        <p className="mo mut" style={{ fontSize: 10.5, marginTop: 10 }}>Toca una celda · flechas ← → para recorrer · columna A a R, fila 1 a 9</p>
      </div>

      <aside aria-live="polite" style={{ borderTop: `3px solid ${f.color}` }}>
        <Pieza o={sel} alto="min(46vh, 420px)" />
        <div style={{ paddingTop: 18 }}>
          <Credito o={sel} />
          <dl className="mo" style={{ fontSize: 10.5, marginTop: 16, display: "grid", gridTemplateColumns: "auto 1fr", gap: "8px 16px", borderTop: "1px solid var(--ink)", paddingTop: 12 }}>
            <dt className="mut">Carrera</dt><dd>{sel.carrera}</dd>
            <dt className="mut">Facultad</dt><dd>{f.nombre} · nivel {f.nivel}</dd>
            <dt className="mut">Semestre</dt><dd>{sel.semestre}.º</dd>
            <dt className="mut">Original</dt><dd>{sel.formato}</dd>
          </dl>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 8, marginTop: 16 }}>
            <button className="btn btn-line" onClick={() => mover(-1)} aria-label="Obra anterior"><span>←</span></button>
            <Link href={`/obra/signo-2027/${sel.celda}`} className="btn btn-ink"><span>Ficha de la obra</span><span>→</span></Link>
            <button className="btn btn-line" onClick={() => mover(1)} aria-label="Obra siguiente"><span>→</span></button>
          </div>
        </div>
      </aside>
    </div>
  );
}
