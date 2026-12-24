"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ALUMNA } from "@/lib/store";
import { COLOR, LIBROS, MODULOS, NOMBRE, fechaCorta, ubicacion, type Libro } from "@/lib/biblioteca";
import { POLITICA, deAlumno, diasHasta, puedeRenovar, renovar, useRegistro, vivos } from "@/lib/prestamos";
import { useListas, useReservasBib } from "@/lib/guardados";
import { nv } from "@/lib/texto";

// Mi biblioteca (web): préstamos con renovación, reservas del próximo ejemplar y listas guardadas.
// ?s=prestados | reservas | listas abre cada pestaña (capturas del manual).
type Pest = "prestados" | "reservas" | "listas";
const libro = (id: string) => LIBROS.find((b) => b.id === id);

function Fila({ b, derecha, children }: { b: Libro; derecha?: React.ReactNode; children?: React.ReactNode }) {
  const m = MODULOS[b.mod - 1];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "6px minmax(0, 1fr) auto", gap: 14, borderTop: "1px solid var(--ink)", padding: "16px 0", alignItems: "start" }}>
      <span style={{ background: COLOR[m.sec], alignSelf: "stretch" }} />
      <div>
        <p className="sc" style={{ fontSize: 24 }}>{nv(b.titulo)}</p>
        <p style={{ fontSize: 14, color: "var(--body)", marginTop: 2 }}>{b.autor} · {b.anio}</p>
        <p className="mo mut" style={{ fontSize: 10.5, marginTop: 6 }}>{NOMBRE[m.sec]} · {ubicacion(b)} · {b.signatura}</p>
        {children}
      </div>
      <div style={{ textAlign: "right" }}>{derecha}</div>
    </div>
  );
}

export default function MiBiblioteca() {
  const [pest, setPest] = useState<Pest>("prestados");
  const [reg, setReg, listo] = useRegistro();
  const [reservas, setReservas] = useReservasBib();
  const [listas, setListas] = useListas();
  const [nueva, setNueva] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => { const s = new URLSearchParams(window.location.search).get("s"); if (s === "reservas" || s === "listas" || s === "prestados") setPest(s); }, []);
  const ir = (p: Pest) => { setPest(p); history.replaceState(null, "", `?s=${p}`); };
  const mios = listo ? deAlumno(reg, ALUMNA.id) : [];
  const total = Object.values(listas).reduce((n, l) => n + l.length, 0);

  return (
    <>
      <section className="wrap" style={{ paddingTop: 40, paddingBottom: 24 }}>
        <p className="mo mut"><Link href="/biblioteca">Biblioteca</Link> / Mi biblioteca</p>
        <h1 className="sa" style={{ fontSize: "clamp(44px, 6vw, 88px)", marginTop: 12 }}>Mi biblioteca</h1>
        <p className="lead" style={{ marginTop: 12 }}>{ALUMNA.nombre} · {ALUMNA.carrera} · {ALUMNA.id}</p>
        <div role="tablist" style={{ display: "flex", flexWrap: "wrap", gap: 0, marginTop: 28, borderBottom: "1px solid var(--ink)" }}>
          {([["prestados", `Prestados · ${mios.length}/${POLITICA.maximo}`], ["reservas", `Reservas · ${reservas.length}`], ["listas", `Guardados · ${total}`]] as [Pest, string][]).map(([k, t]) => (
            <button key={k} role="tab" aria-selected={pest === k} onClick={() => ir(k)} className="mo"
              style={{ fontSize: 11, padding: "12px 18px", background: pest === k ? "var(--ink)" : "transparent", color: pest === k ? "var(--paper)" : "var(--ink)" }}>{t}</button>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 72, minHeight: "40vh" }}>
        {msg && <p className="mo" role="status" style={{ fontSize: 11, marginBottom: 12 }}>{msg}</p>}

        {pest === "prestados" && (<>
          {mios.map((p) => {
            const b = libro(p.libro)!; const d = diasHasta(p.vence); const no = puedeRenovar(reg, p);
            return (
              <Fila key={p.id} b={b} derecha={<>
                <p className="sa" style={{ fontSize: 30, color: d < 0 ? "var(--mat)" : "var(--ink)" }}>{d < 0 ? `${-d} d` : d === 0 ? "Hoy" : `${d} d`}</p>
                <p className="mo mut" style={{ fontSize: 10 }}>{d < 0 ? "de retraso" : `vence el ${fechaCorta(p.vence)}`}</p>
                <button className="btn btn-line" disabled={!!no} title={no || undefined} onClick={() => { const [r, t] = renovar(reg, p.id); setReg(r); setMsg(t); }}
                  style={{ marginTop: 10, opacity: no ? 0.4 : 1 }}><span>Renovar</span><span>{p.renov}/{POLITICA.renovaciones}</span></button>
              </>}>
                {d <= POLITICA.aviso && d >= 0 && <p className="mo" style={{ fontSize: 10.5, marginTop: 8 }}>La app te avisó: quedan {d} días</p>}
              </Fila>
            );
          })}
          {listo && !mios.length && <p className="lead">No tienes libros prestados.</p>}
          <p className="mo mut" style={{ fontSize: 10.5, marginTop: 20 }}>Se devuelven en el buzón de la puerta o en el mostrador · 1 día sin préstamos por cada día de retraso, sin multas</p>
        </>)}

        {pest === "reservas" && (<>
          {reservas.map((id, i) => {
            const b = libro(id); if (!b) return null;
            const prox = vivos(b, listo ? reg : undefined).filter((e) => e.vence).map((e) => e.vence!).sort()[0];
            return <Fila key={id} b={b} derecha={<>
              <p className="sa" style={{ fontSize: 30 }}>{i + 1}.º</p><p className="mo mut" style={{ fontSize: 10 }}>en la fila</p>
              <button className="mo" style={{ fontSize: 10.5, marginTop: 10, borderBottom: "1px solid var(--ink)" }} onClick={() => setReservas(reservas.filter((x) => x !== id))}>Cancelar</button>
            </>}>
              <p className="mo" style={{ fontSize: 10.5, marginTop: 8 }}>{prox ? `Vuelve un ejemplar el ${fechaCorta(prox)}. Te lo guardamos 48 horas en el mostrador.` : "Te avisamos cuando haya un ejemplar."}</p>
            </Fila>;
          })}
          {!reservas.length && (
            <div style={{ border: "1px solid var(--ink)", padding: 24, maxWidth: 560 }}>
              <p className="sc" style={{ fontSize: 28 }}>Sin reservas</p>
              <p style={{ fontSize: 15, color: "var(--body)", marginTop: 8 }}>Cuando un libro está prestado, en el catálogo aparece «Reservar el próximo ejemplar». Al volver, la app te avisa y su balda se enciende cuando lo recoges.</p>
              <Link href="/biblioteca#catalogo" className="btn btn-ink" style={{ marginTop: 16, display: "inline-flex", gap: 24 }}><span>Ir al catálogo</span><span>→</span></Link>
            </div>
          )}
        </>)}

        {pest === "listas" && (<>
          {Object.entries(listas).map(([n, ids]) => (
            <div key={n} style={{ marginBottom: 40 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16 }}>
                <h2 className="sc" style={{ fontSize: 32 }}>{n}</h2>
                <span className="mo mut" style={{ fontSize: 10.5 }}>{ids.length} {ids.length === 1 ? "libro" : "libros"}</span>
              </div>
              {ids.map((id) => {
                const b = libro(id); if (!b) return null;
                const libres = vivos(b, listo ? reg : undefined).filter((e) => e.estado === "disponible").length;
                return <Fila key={id} b={b} derecha={<>
                  <p className="mo" style={{ fontSize: 10.5 }}>{libres ? `${libres} en el estante` : "Prestado"}</p>
                  <button className="mo" style={{ fontSize: 10.5, marginTop: 10, borderBottom: "1px solid var(--ink)" }} onClick={() => setListas({ ...listas, [n]: ids.filter((x) => x !== id) })}>Quitar</button>
                </>} />;
              })}
              {!ids.length && <p style={{ fontSize: 15, color: "var(--body)", borderTop: "1px solid var(--ink)", paddingTop: 14 }}>Lista vacía. Guarda libros desde el catálogo con «+ {n}».</p>}
            </div>
          ))}
          <form onSubmit={(e) => { e.preventDefault(); const t = nueva.trim(); if (t && !listas[t]) setListas({ ...listas, [t]: [] }); setNueva(""); }}
            style={{ display: "flex", maxWidth: 520, border: "1px solid var(--ink)", background: "#fff" }}>
            <label htmlFor="nl" className="sr-only">Nombre de la lista nueva</label>
            <input id="nl" value={nueva} onChange={(e) => setNueva(e.target.value)} placeholder="Nombre de la lista nueva" style={{ flex: 1, border: 0, padding: "14px 16px", fontSize: 16, fontFamily: "Geist", background: "transparent", outline: "none" }} />
            <button className="btn btn-ink" type="submit"><span>Crear lista</span></button>
          </form>
        </>)}
      </section>
    </>
  );
}
