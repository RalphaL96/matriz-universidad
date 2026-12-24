"use client";
import { useEffect, useMemo, useState } from "react";
import { useRegistro, vivos } from "@/lib/prestamos";
import Link from "next/link";
import { useListas, useReservasBib } from "@/lib/guardados";
import { BALDAS, COLOR, EJE_Y, LIB, LIBROS, MODULOS, NOMBRE, PUERTA, VANOS, buscar, fechaCorta, ubicacion, type Libro, type Sec } from "@/lib/biblioteca";
import { nv } from "@/lib/texto";

const SUGERENCIAS = ["retícula", "serigrafía", "color", "cine", "Arduino", "cerámica", "sonido", "Barthes"];
const ESTADO: Record<string, string> = { disponible: "Disponible", prestado: "Prestado", reservado: "Reservado", consulta: "Solo en sala" };
const SEGUNDOS = 120;

// recorrido desde la puerta del Ágora hasta el vano del libro: eje → cabecera del módulo → pasillo de la cara → vano
function ruta(b: Libro) {
  const m = MODULOS[b.mod - 1];
  const yP = m.y + (b.cara === "N" ? 0.9 : -0.9);
  const xEntrada = m.x1 > 84 ? m.x1 + 0.6 : 82.8;
  const xV = m.x0 + (b.vano - 0.5) * ((m.x1 - m.x0) / VANOS);
  return [[PUERTA.x, PUERTA.y], [PUERTA.x - 2.5, EJE_Y], [xEntrada, EJE_Y], [xEntrada, yP], [xV, yP]] as [number, number][];
}
function metros(p: [number, number][]) { let s = 0; for (let i = 1; i < p.length; i++) s += Math.abs(p[i][0] - p[i - 1][0]) + Math.abs(p[i][1] - p[i - 1][1]); return Math.round(s); }

function Plano({ b }: { b: Libro }) {
  const pad = 1.2, W = LIB.x1 - LIB.x0 + 2 * pad + 3, H = LIB.y1 - LIB.y0 + 2 * pad;
  const X = (x: number) => x - LIB.x0 + pad, Y = (y: number) => LIB.y1 - y + pad;
  const m = MODULOS[b.mod - 1], p = ruta(b), c = COLOR[m.sec];
  const fin = p[p.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }} role="img" aria-label={`Plano de la biblioteca con la ruta al módulo ${m.n}`}>
      <rect x={X(LIB.x0)} y={Y(LIB.y1)} width={LIB.x1 - LIB.x0} height={LIB.y1 - LIB.y0} fill="#fbfaf7" stroke="#5E8FA8" strokeWidth=".18" />
      <rect x={X(57.72)} y={Y(77.66)} width={34.7} height={5.66} fill="#e3dfd8" />
      <rect x={X(60)} y={Y(70.2)} width={17.4} height={6} fill="#e3dfd8" />
      {[48.3, 51.6, 54.9, 58.2, 61.5].flatMap((y) => [62.4, 68.4].map((x) => <rect key={`${x}${y}`} x={X(x - 2.4)} y={Y(y + 0.6)} width={4.8} height={1.2} fill="#fff" stroke="#bbb" strokeWidth=".08" />))}
      {MODULOS.map((u) => (
        <rect key={u.n} x={X(u.x0)} y={Y(u.y + 0.3)} width={u.x1 - u.x0} height={0.6} fill={u.n === m.n ? COLOR[u.sec] : "#cfc9bf"} stroke={u.n === m.n ? "var(--ink)" : "none"} strokeWidth=".12" />
      ))}
      <polyline points={p.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")} fill="none" stroke="var(--ink)" strokeWidth=".32" strokeDasharray=".1 .6" strokeLinecap="round" />
      <circle cx={X(fin[0])} cy={Y(fin[1])} r=".9" fill={c} stroke="var(--ink)" strokeWidth=".18" />
      <path d={`M${X(PUERTA.x) + 2.6} ${Y(PUERTA.y)} h-2.2 m.8 -.8 l-.8 .8 l.8 .8`} fill="none" stroke="var(--pig)" strokeWidth=".32" />
      <text x={X(PUERTA.x) + 0.4} y={Y(PUERTA.y) - 1.4} fontFamily="Geist Mono" fontSize="1.1" fill="var(--mut)">ÁGORA</text>
      <text x={X(m.x0)} y={Y(m.y + 0.3) - 0.5} fontFamily="Geist Mono" fontSize="1.1" fill="var(--ink)">{`M${String(m.n).padStart(2, "0")}`}</text>
    </svg>
  );
}

function Anaquel({ b, encendido }: { b: Libro; encendido: boolean }) {
  const m = MODULOS[b.mod - 1], c = COLOR[m.sec];
  const w = 40, h = 30;
  return (
    <svg viewBox={`0 0 ${VANOS * w + 8} ${BALDAS * h + 14}`} style={{ width: "100%", display: "block", background: "#16161c" }} role="img"
      aria-label={`Cara ${b.cara === "N" ? "norte" : "sur"} del módulo ${m.n}: vano ${b.vano}, balda ${b.balda}${encendido ? ", barra encendida" : ""}`}>
      <defs><filter id="brillo" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="3" /></filter></defs>
      {Array.from({ length: VANOS }, (_, v) => Array.from({ length: BALDAS }, (_, k) => {
        const x = 4 + v * w, y = 4 + k * h, on = v + 1 === b.vano && k + 1 === b.balda;
        const lomos = Array.from({ length: 9 }, (_, i) => (((v * 7 + k * 3 + i * 5) % 7) / 7));
        return (
          <g key={`${v}-${k}`}>
            <rect x={x} y={y} width={w - 2} height={h - 2} fill="#202028" />
            {lomos.map((r, i) => <rect key={i} x={x + 2 + i * 3.9} y={y + 5 + r * 7} width={3.3} height={h - 9 - r * 7} fill={on ? c : ["#e6dcc6", "#8e8c88", "#7a2e35", "#2e3f66", "#c49a45", "#f2f0ea", "#3f5e4c"][(v + k + i) % 7]} opacity={on ? 1 : 0.55} />)}
            <rect x={x} y={y + h - 4} width={w - 2} height={2} fill={on && encendido ? c : "#4a4a52"} />
            {on && encendido && <rect className="um-led" x={x - 2} y={y + h - 6} width={w + 2} height={6} fill={c} filter="url(#brillo)" />}
          </g>
        );
      }))}
    </svg>
  );
}

export default function Buscador({ compacto = false }: { compacto?: boolean }) {
  const [q, setQ] = useState("");
  const [sec, setSec] = useState<Sec | "">("");
  const [sel, setSel] = useState<string>("");
  const [encendido, setEncendido] = useState(0);
  const [reservas, setReservas] = useReservasBib();
  const [listas, setListas] = useListas();
  const [reg, , listo] = useRegistro();
  const ejs = (x: Libro) => vivos(x, listo ? reg : undefined);
  useEffect(() => { if (encendido <= 0) return; const t = setTimeout(() => setEncendido((s) => s - 1), 1000); return () => clearTimeout(t); }, [encendido]);
  const res = useMemo(() => buscar(q, sec), [q, sec]);
  const b = LIBROS.find((x) => x.id === sel) || (q || sec ? res[0] : undefined);
  const m = b ? MODULOS[b.mod - 1] : undefined;
  const elegir = (id: string) => { setSel(id); setEncendido(0); };
  const reservar = (id: string) => {
    setReservas((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]));
  };
  const libre = b ? ejs(b).filter((e) => e.estado === "disponible" || e.estado === "consulta").length : 0;
  const prox = b && ejs(b).filter((e) => e.vence).map((e) => e.vence!).sort()[0];
  return (
    <div>
      <style>{`.um-led{animation:um-led 1.1s ease-in-out 3, um-led-fijo 1s 3.3s forwards}@keyframes um-led{0%,100%{opacity:.15}50%{opacity:1}}@keyframes um-led-fijo{to{opacity:.95}}
        @media (prefers-reduced-motion: reduce){.um-led{animation:none;opacity:.95}}`}</style>
      <label className="mo mut" htmlFor="um-q" style={{ display: "block", marginBottom: 8 }}>Buscar por palabra clave, autor, tema o signatura</label>
      <div style={{ display: "flex", border: "1px solid var(--ink)", background: "#fff" }}>
        <input id="um-q" value={q} onChange={(e) => { setQ(e.target.value); setSel(""); setEncendido(0); }} placeholder="retícula, Barthes, 741.6" autoComplete="off"
          style={{ flex: 1, minWidth: 0, border: 0, padding: compacto ? "13px 14px" : "16px 18px", fontSize: compacto ? 16 : 18, fontFamily: "Geist", background: "transparent", outline: "none" }} />
        {q && <button onClick={() => { setQ(""); setSel(""); }} className="mo" style={{ padding: "0 16px" }} aria-label="Borrar búsqueda">Borrar</button>}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
        {SUGERENCIAS.map((s) => <button key={s} className="mo" onClick={() => { setQ(s); setSel(""); setEncendido(0); }} style={{ border: "1px solid var(--ink)", padding: "7px 10px", fontSize: 11 }}>{s}</button>)}
      </div>
      <div role="group" aria-label="Sección" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
        {(["", "PIG", "MAT", "LUZ", "OND", "COD", "GEN"] as const).map((s) => (
          <button key={s || "todo"} aria-pressed={sec === s} onClick={() => { setSec(s); setSel(""); }} className="mo"
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 9px", fontSize: 11, background: sec === s ? "var(--ink)" : "transparent", color: sec === s ? "#fff" : "var(--ink)" }}>
            {s && <span className="sq" style={{ background: COLOR[s] }} />}{s ? NOMBRE[s] : "Todo"}
          </button>
        ))}
      </div>

      <div className={compacto ? undefined : "dos-uno"} style={{ marginTop: 24, ...(compacto ? { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 } : {}) }}>
        <div>
          <p className="mo mut" style={{ marginBottom: 6 }}>{q || sec ? `${res.length} ${res.length === 1 ? "resultado" : "resultados"}` : `${LIBROS.length} títulos en el catálogo de prueba`}</p>
          <ul style={{ listStyle: "none", maxHeight: compacto ? 300 : 620, overflowY: "auto", borderTop: "1px solid var(--ink)" }}>
            {(q || sec ? res : LIBROS).map((x) => {
              const mm = MODULOS[x.mod - 1], d = ejs(x).filter((e) => e.estado === "disponible").length, on = b?.id === x.id;
              return (
                <li key={x.id}>
                  <button onClick={() => elegir(x.id)} aria-current={on ? "true" : undefined}
                    style={{ width: "100%", textAlign: "left", display: "grid", gridTemplateColumns: "6px 1fr auto", gap: 12, padding: "12px 8px 12px 0", borderBottom: "1px solid #0e0e1322", background: on ? "#fff" : "transparent" }}>
                    <span style={{ background: COLOR[mm.sec] }} />
                    <span><span style={{ fontSize: 15, fontWeight: 500 }}>{nv(x.titulo)}</span><br /><span style={{ fontSize: 13, color: "var(--body)" }}>{x.autor} · {x.anio}</span></span>
                    <span className="mo" style={{ fontSize: 10.5, color: d ? "var(--ink)" : "var(--mut)", alignSelf: "center" }}>{d ? `${d} disp.` : "prestado"}</span>
                  </button>
                </li>
              );
            })}
            {(q || sec) && !res.length && <li style={{ padding: "16px 0", fontSize: 15, color: "var(--body)" }}>Ningún título tiene todas esas palabras. Prueba con una sola o con el número Dewey.</li>}
          </ul>
        </div>

        {b && m ? (
          <article aria-live="polite">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="sq" style={{ background: COLOR[m.sec], width: 14, height: 14 }} />
              <span className="mo">{NOMBRE[m.sec]} · {m.rango} · {m.tema}</span>
            </div>
            <h2 className="sc" style={{ fontSize: compacto ? 28 : 40, marginTop: 10 }}>{nv(b.titulo)}</h2>
            <p style={{ fontSize: 16, color: "var(--body)", marginTop: 6 }}>{b.autor} · {b.anio}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 1, background: "var(--ink)", border: "1px solid var(--ink)", marginTop: 18 }}>
              {[["Signatura", b.signatura], ["Ubicación", ubicacion(b)], ["Módulo", `${String(b.mod).padStart(2, "0")} · cara ${b.cara === "N" ? "norte" : "sur"}`], ["Vano y balda", `vano ${b.vano} · balda ${b.balda}`]].map(([k, v]) => (
                <div key={k} style={{ background: "var(--paper)", padding: "10px 12px" }}><p className="mo mut" style={{ fontSize: 10 }}>{k}</p><p className="mo" style={{ fontSize: 13, marginTop: 4 }}>{v}</p></div>
              ))}
            </div>
            <ul style={{ listStyle: "none", marginTop: 14 }}>
              {ejs(b).map((e) => (
                <li key={e.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "8px 0", borderBottom: "1px solid #0e0e1322", fontSize: 14 }}>
                  <span className="mo" style={{ fontSize: 11 }}>Ejemplar {e.id}</span>
                  <span><b style={{ fontWeight: 500 }}>{ESTADO[e.estado]}</b>{e.vence ? ` hasta el ${fechaCorta(e.vence)}` : ""}</span>
                </li>
              ))}
            </ul>

            <div style={{ display: "grid", gridTemplateColumns: compacto ? "1fr" : "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: 16, marginTop: 20 }}>
              <figure>
                <Plano b={b} />
                <figcaption className="mo mut" style={{ fontSize: 10.5, marginTop: 6 }}>Desde la puerta del Ágora · {metros(ruta(b))} m</figcaption>
              </figure>
              <figure>
                <Anaquel b={b} encendido={encendido > 0} />
                <figcaption className="mo mut" style={{ fontSize: 10.5, marginTop: 6 }}>Módulo {String(b.mod).padStart(2, "0")} · cara {b.cara === "N" ? "norte" : "sur"} · vano {b.vano} · balda {b.balda}</figcaption>
              </figure>
            </div>

            {libre > 0 ? (
              <div style={{ marginTop: 16 }}>
                <button className="btn" onClick={() => setEncendido(encendido > 0 ? 0 : SEGUNDOS)} aria-pressed={encendido > 0}
                  style={{ width: "100%", background: encendido > 0 ? "var(--ink)" : COLOR[m.sec], color: encendido > 0 ? "#fff" : "var(--ink)" }}>
                  <span>{encendido > 0 ? "Apagar la barra" : "Iluminar en el estante"}</span><span>{encendido > 0 ? `${Math.floor(encendido / 60)}:${String(encendido % 60).padStart(2, "0")}` : "→"}</span>
                </button>
                <p style={{ fontSize: 14, color: "var(--body)", marginTop: 10 }}>
                  {encendido > 0
                    ? `La barra del vano ${b.vano}, balda ${b.balda}, parpadea tres veces y queda encendida en el color de ${NOMBRE[m.sec]}. Se apaga sola cuando registras el préstamo o en dos minutos.`
                    : `Al pedirlo, el tramo de luz bajo esa balda se enciende en el color de la sección. Funciona desde los terminales de la biblioteca y desde la app.`}
                </p>
              </div>
            ) : (
              <div style={{ marginTop: 16 }}>
                <button className="btn btn-line" onClick={() => reservar(b.id)} aria-pressed={reservas.includes(b.id)} style={{ width: "100%" }}>
                  <span>{reservas.includes(b.id) ? "Reservado · cancelar" : "Reservar el próximo ejemplar"}</span><span>{prox ? `vuelve el ${fechaCorta(prox)}` : ""}</span>
                </button>
                <p style={{ fontSize: 14, color: "var(--body)", marginTop: 10 }}>No hay ejemplares en el estante. Cuando vuelva uno, la app te avisa y la barra de su lugar se enciende al recogerlo.</p>
              </div>
            )}
            <div style={{ marginTop: 20, borderTop: "1px solid var(--ink)", paddingTop: 12 }}>
              <p className="mo mut" style={{ fontSize: 10.5 }}>Guardar en una lista</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                {Object.keys(listas).map((n) => {
                  const dentro = listas[n].includes(b.id);
                  return <button key={n} className="mo" aria-pressed={dentro} onClick={() => setListas({ ...listas, [n]: dentro ? listas[n].filter((x) => x !== b.id) : [...listas[n], b.id] })}
                    style={{ fontSize: 10.5, padding: "7px 10px", border: "1px solid var(--ink)", background: dentro ? "var(--ink)" : "transparent", color: dentro ? "var(--paper)" : "var(--ink)" }}>{dentro ? "✓ " : "+ "}{n}</button>;
                })}
              </div>
              <Link href="/biblioteca/mi-biblioteca?s=listas" className="mo" style={{ display: "inline-block", fontSize: 10.5, marginTop: 10, borderBottom: "1px solid var(--ink)" }}>Ver mi biblioteca →</Link>
            </div>
          </article>
        ) : (
          <div style={{ border: "1px solid var(--ink)", padding: 24 }}>
            <p className="sc" style={{ fontSize: 28 }}>Escribe una palabra</p>
            <p style={{ fontSize: 15, color: "var(--body)", marginTop: 8 }}>Verás si el libro está en el estante, en qué módulo, cara, vano y balda queda, y podrás encender la barra de luz de ese lugar.</p>
          </div>
        )}
      </div>
    </div>
  );
}
