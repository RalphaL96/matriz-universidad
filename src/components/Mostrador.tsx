"use client";
import { nv } from "@/lib/texto";
import { useState } from "react";
import { COLOR, LIBROS, MODULOS } from "@/lib/biblioteca";
import {
  ALUMNOS, REGLAS, activoDe, activos, alumno, arco, devolver, diasHasta, ejemplares, hora, prestar, semilla, suspendido, useRegistro,
  type Registro,
} from "@/lib/prestamos";

const dm = (f: string) => `${f.slice(8)}/${f.slice(5, 7)}`;
const titulo = (id: string) => LIBROS.find((b) => b.id === id)!;
const OPC = ejemplares.slice().sort((a, b) => a.b.titulo.localeCompare(b.b.titulo));
type Res = { txt: string; ok: boolean } | null;

function Herramienta({ n, t, d, children, res }: { n: string; t: string; d: string; children: React.ReactNode; res: Res }) {
  return (
    <div style={{ border: "1px solid var(--ink)", padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
      <p className="mo mut">{n}</p>
      <p className="sc" style={{ fontSize: 28 }}>{t}</p>
      <p style={{ fontSize: 14, color: "var(--body)" }}>{d}</p>
      {children}
      {res && <p role="status" style={{ fontSize: 14, padding: 10, background: res.ok ? "#fff" : "var(--ink)", color: res.ok ? "var(--ink)" : "#fff", borderLeft: `6px solid ${res.ok ? "var(--cod)" : "var(--mat)"}` }}>{res.txt}</p>}
    </div>
  );
}

const sel: React.CSSProperties = { width: "100%", padding: "11px 10px", border: "1px solid var(--ink)", background: "#fff", fontFamily: "Geist", fontSize: 14 };

export default function Mostrador() {
  const [reg, setReg, listo] = useRegistro();
  const [al, setAl] = useState(ALUMNOS[0].id);
  const [ejP, setEjP] = useState("");
  const [ejA, setEjA] = useState("");
  const [ejD, setEjD] = useState("");
  const [rP, setRP] = useState<Res>(null), [rA, setRA] = useState<Res>(null), [rD, setRD] = useState<Res>(null);
  const [luz, setLuz] = useState<"" | "ok" | "alarma">("");
  const [filtro, setFiltro] = useState<"todos" | "pronto" | "vencidos">("todos");
  const [q, setQ] = useState("");
  if (!listo) return <div style={{ minHeight: 600 }} />;

  const aplica = (f: (r: Registro) => [Registro, string, boolean], set: (r: Res) => void) => { const [n, t, ok] = f(reg); if (n !== reg) setReg(n); set({ txt: t, ok }); return ok; };
  const lista = activos(reg).filter((p) => {
    const d = diasHasta(p.vence);
    if (filtro === "pronto" && !(d >= 0 && d <= 3)) return false;
    if (filtro === "vencidos" && d >= 0) return false;
    if (!q) return true;
    const a = alumno(p.alumno)!, b = titulo(p.libro);
    return `${a.nombre} ${a.id} ${b.titulo} ${p.ej}`.toLowerCase().includes(q.toLowerCase());
  }).sort((x, y) => x.vence.localeCompare(y.vence));
  const nVenc = activos(reg).filter((p) => diasHasta(p.vence) < 0).length;
  const nPronto = activos(reg).filter((p) => { const d = diasHasta(p.vence); return d >= 0 && d <= 3; }).length;
  const enPrestamo = OPC.filter(({ e }) => activoDe(reg, e.id));

  return (
    <div>
      <div className="grid3" style={{ alignItems: "stretch" }}>
        <Herramienta n="01 · Quiosco" t="Autopréstamo" res={rP}
          d="El estudiante escanea el QR de su carnet y apoya el libro. El quiosco lee la etiqueta RFID, registra a quién se presta y la desactiva para el arco.">
          <label className="mo mut" htmlFor="m-al" style={{ fontSize: 10 }}>Carnet</label>
          <select id="m-al" value={al} onChange={(e) => setAl(e.target.value)} style={sel}>
            {ALUMNOS.map((a) => <option key={a.id} value={a.id}>{a.nombre} · {a.id}</option>)}
          </select>
          <label className="mo mut" htmlFor="m-ejp" style={{ fontSize: 10 }}>Etiqueta del libro</label>
          <select id="m-ejp" value={ejP} onChange={(e) => setEjP(e.target.value)} style={sel}>
            <option value="">Elige un ejemplar</option>
            {OPC.map(({ e, b }) => <option key={e.id} value={e.id}>{e.id} · {b.titulo}{activoDe(reg, e.id) ? " (prestado)" : e.estado === "consulta" ? " (consulta)" : ""}</option>)}
          </select>
          <button className="btn btn-ink" disabled={!ejP} style={{ opacity: ejP ? 1 : 0.4 }} onClick={() => aplica((r) => prestar(r, al, ejP), setRP)}><span>Registrar préstamo</span><span>→</span></button>
        </Herramienta>

        <Herramienta n="02 · Salida" t="Arco antirrobo" res={rA}
          d="Cada etiqueta que cruza el arco se consulta en el registro. Si tiene préstamo, pasa y queda anotada la hora de salida. Si no, suena y se enciende en rojo.">
          <label className="mo mut" htmlFor="m-eja" style={{ fontSize: 10 }}>Libro que cruza</label>
          <select id="m-eja" value={ejA} onChange={(e) => { setEjA(e.target.value); setLuz(""); }} style={sel}>
            <option value="">Elige un ejemplar</option>
            {OPC.map(({ e, b }) => <option key={e.id} value={e.id}>{e.id} · {b.titulo}</option>)}
          </select>
          <div aria-hidden style={{ display: "flex", gap: 10, justifyContent: "center", padding: "10px 0" }}>
            {[0, 1].map((i) => <div key={i} style={{ width: 16, height: 92, background: luz === "ok" ? "var(--cod)" : luz === "alarma" ? "var(--mat)" : "#d8d3cb", transition: "background .2s" }} />)}
          </div>
          <button className="btn btn-ink" disabled={!ejA} style={{ opacity: ejA ? 1 : 0.4 }} onClick={() => setLuz(aplica((r) => arco(r, ejA), setRA) ? "ok" : "alarma")}><span>Cruzar el arco</span><span>→</span></button>
        </Herramienta>

        <Herramienta n="03 · Buzón" t="Devolución" res={rD}
          d="El buzón lee la etiqueta, cierra el préstamo, la vuelve a activar y avisa al estudiante. Si llegó tarde, suma los días sin préstamo.">
          <label className="mo mut" htmlFor="m-ejd" style={{ fontSize: 10 }}>Libro que entra</label>
          <select id="m-ejd" value={ejD} onChange={(e) => setEjD(e.target.value)} style={sel}>
            <option value="">Elige un ejemplar prestado</option>
            {enPrestamo.map(({ e, b }) => <option key={e.id} value={e.id}>{e.id} · {b.titulo} · {alumno(activoDe(reg, e.id)!.alumno)?.nombre}</option>)}
          </select>
          <button className="btn btn-ink" disabled={!ejD} style={{ opacity: ejD ? 1 : 0.4 }} onClick={() => { aplica((r) => devolver(r, ejD), setRD); setEjD(""); }}><span>Devolver</span><span>→</span></button>
        </Herramienta>
      </div>

      <section aria-label="Registro de préstamos" style={{ marginTop: 48 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: 16 }}>
          <div>
            <h2 className="sa" style={{ fontSize: "clamp(32px, 3.4vw, 48px)" }}>Quién tiene cada libro</h2>
            <p className="mo mut" style={{ marginTop: 8 }}>{activos(reg).length} en préstamo · {nPronto} vencen en 3 días · {nVenc} vencidos</p>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {([["todos", "Todos"], ["pronto", "Vencen pronto"], ["vencidos", "Vencidos"]] as const).map(([k, t]) => (
              <button key={k} className="mo" aria-pressed={filtro === k} onClick={() => setFiltro(k)} style={{ padding: "8px 10px", fontSize: 11, background: filtro === k ? "var(--ink)" : "transparent", color: filtro === k ? "#fff" : "var(--ink)", border: "1px solid var(--ink)" }}>{t}</button>
            ))}
            <label htmlFor="m-q" className="mo mut" style={{ position: "absolute", left: -999 }}>Buscar en el registro</label>
            <input id="m-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, carnet o título" style={{ ...sel, width: 220, padding: "8px 10px" }} />
          </div>
        </div>
        <div style={{ overflowX: "auto", marginTop: 16 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 860, fontSize: 14 }}>
            <thead>
              <tr className="mo mut" style={{ textAlign: "left", fontSize: 10.5 }}>
                {["Estudiante", "Libro", "Ejemplar", "Salió por el arco", "Vence", "Estado"].map((h) => <th key={h} style={{ padding: "8px 10px 8px 0", borderBottom: "1px solid var(--ink)", fontWeight: 400 }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => {
                const a = alumno(p.alumno)!, b = titulo(p.libro), d = diasHasta(p.vence), sec = MODULOS[b.mod - 1].sec;
                return (
                  <tr key={p.id} style={{ borderBottom: "1px solid #0e0e1322" }}>
                    <td style={{ padding: "10px 10px 10px 0" }}>{a.nombre}<br /><span className="mo mut" style={{ fontSize: 10 }}>{a.id} · {nv(a.carrera)}</span></td>
                    <td style={{ padding: "10px 10px 10px 0" }}><span className="sq" style={{ background: COLOR[sec], marginRight: 8 }} />{b.titulo}</td>
                    <td className="mo" style={{ fontSize: 11 }}>{p.ej}</td>
                    <td className="mo" style={{ fontSize: 11 }}>{p.salida ? `${dm(p.salida.slice(0, 10))} · ${hora(p.salida)}` : <span className="mut">Aún en la sala</span>}</td>
                    <td className="mo" style={{ fontSize: 11 }}>{dm(p.vence)}{p.renov ? <span className="mut"> · renovado {p.renov}</span> : null}</td>
                    <td className="mo" style={{ fontSize: 11 }}>
                      <span style={{ padding: "4px 7px", background: d < 0 ? "var(--mat)" : d <= 3 ? "var(--ink)" : "transparent", color: d <= 3 ? "#fff" : "var(--ink)", border: d > 3 ? "1px solid var(--ink)" : "none" }}>
                        {d < 0 ? `Vencido ${-d}\u00a0d` : d === 0 ? "Vence hoy" : `${d} d`}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {!lista.length && <tr><td colSpan={6} style={{ padding: "16px 0", color: "var(--body)" }}>Ningún préstamo con ese filtro.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 40, marginTop: 48 }}>
        <section aria-label="Movimientos">
          <h2 className="sc" style={{ fontSize: 32 }}>Movimientos</h2>
          <ul style={{ listStyle: "none", marginTop: 12, borderTop: "1px solid var(--ink)" }}>
            {reg.eventos.slice(0, 12).map((e) => (
              <li key={e.id} style={{ display: "grid", gridTemplateColumns: "54px 92px 1fr", gap: 10, padding: "9px 0", borderBottom: "1px solid #0e0e1322", fontSize: 13.5 }}>
                <span className="mo mut" style={{ fontSize: 10.5 }}>{hora(e.t)}</span>
                <span className="mo" style={{ fontSize: 10.5, color: e.tipo === "alarma" ? "var(--mat)" : "var(--ink)" }}>{{ prestamo: "Préstamo", salida: "Arco", alarma: "Alarma", devolucion: "Devolución", renovacion: "Renovación" }[e.tipo]}</span>
                <span>{titulo(e.libro).titulo}<br /><span style={{ color: "var(--body)", fontSize: 13 }}>{e.texto}</span></span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-label="Política de préstamo">
          <h2 className="sc" style={{ fontSize: 32 }}>Reglas del préstamo</h2>
          <dl style={{ marginTop: 12, borderTop: "1px solid var(--ink)" }}>
            {REGLAS.map(([k, v]) => (
              <div key={k} style={{ display: "grid", gridTemplateColumns: "100px 1fr", gap: 10, padding: "9px 0", borderBottom: "1px solid #0e0e1322" }}>
                <dt className="mo" style={{ fontSize: 11 }}>{k}</dt><dd style={{ fontSize: 14, color: "var(--body)" }}>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mo mut" style={{ fontSize: 10.5, marginTop: 14 }}>
            {ALUMNOS.filter((a) => suspendido(reg, a.id)).length} personas sin préstamos por retraso ahora
          </p>
          <button className="mo" onClick={() => { setReg(semilla()); setRP(null); setRA(null); setRD(null); setLuz(""); }} style={{ marginTop: 14, border: "1px solid var(--ink)", padding: "8px 10px", fontSize: 11 }}>Reiniciar la demostración</button>
        </section>
      </div>
    </div>
  );
}
