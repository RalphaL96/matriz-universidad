"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { ALUMNA, useLocal } from "@/lib/store";
import { BECA, CONSTANCIAS, CUOTAS, LAPSOS, MAX_UC, METODOS, RESUMEN, type Cuota } from "@/lib/cuenta";

// Mi cuenta (web) · Control de estudios: inscripción por lapso, pagos y constancias.
// ?s=resumen | inscripcion | pagos | constancias  y  ?l=2027-I para abrir un lapso (capturas del manual).
type Pest = "resumen" | "inscripcion" | "pagos" | "constancias";
type Insc = { lapso: string; secciones: Record<string, string>; confirmada?: string };
const usd = (n: number) => `${n.toFixed(2).replace(".", ",")} USD`;
const fecha = (iso: string) => { const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };
const ABIERTO = LAPSOS.find((l) => l.estado === "inscripción")!;

export default function Cuenta() {
  const [pest, setPest] = useState<Pest>("resumen");
  const [lapso, setLapso] = useState(ABIERTO.id);
  const [insc, setInsc] = useLocal<Insc>("um-insc", { lapso: ABIERTO.id, secciones: { "PIG-801": "A", "PIG-810": "A", "TEO-806": "A" } });
  const [cuotas, setCuotas] = useLocal<Cuota[]>("um-cuotas", CUOTAS);
  const [pago, setPago] = useState<{ ids: string[]; metodo: string; ref: string } | null>(null);
  const [pedidas, setPedidas] = useLocal<Record<string, string>>("um-constancias", {});
  const [qr, setQr] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s = q.get("s") as Pest | null; if (s && ["resumen", "inscripcion", "pagos", "constancias"].includes(s)) setPest(s);
    const l = q.get("l"); if (l && LAPSOS.some((x) => x.id === l)) setLapso(l);
  }, []);
  useEffect(() => { if (insc.confirmada) QRCode.toDataURL(`UM|${ALUMNA.id}|${insc.lapso}|${insc.confirmada}`, { margin: 1, width: 240 }).then(setQr); }, [insc.confirmada, insc.lapso]);
  const ir = (p: Pest) => { setPest(p); history.replaceState(null, "", `?s=${p}${p === "inscripcion" ? `&l=${lapso}` : ""}`); };

  const L = LAPSOS.find((x) => x.id === lapso)!;
  const uc = ABIERTO.materias.filter((m) => insc.secciones[m.cod]).reduce((n, m) => n + m.uc, 0);
  const deuda = cuotas.filter((q) => q.estado === "vencida" || q.estado === "pendiente");
  const vencidas = cuotas.filter((q) => q.estado === "vencida");
  const solvente = vencidas.length === 0;

  return (
    <>
      <section className="wrap" style={{ paddingTop: 40, paddingBottom: 24 }}>
        <p className="mo mut">Mi cuenta · Control de estudios</p>
        <h1 className="sa" style={{ fontSize: "clamp(44px, 6vw, 88px)", marginTop: 12 }}>{ALUMNA.nombre}</h1>
        <p className="lead" style={{ marginTop: 10 }}>{ALUMNA.carrera} · Pigmento · {ALUMNA.semestre}.º semestre · {ALUMNA.id}</p>
        <div role="tablist" style={{ display: "flex", flexWrap: "wrap", marginTop: 28, borderBottom: "1px solid var(--ink)" }}>
          {([["resumen", "Resumen"], ["inscripcion", "Inscripción"], ["pagos", `Pagos${vencidas.length ? ` · ${vencidas.length} vencida` : ""}`], ["constancias", "Constancias"]] as [Pest, string][]).map(([k, t]) => (
            <button key={k} role="tab" aria-selected={pest === k} onClick={() => ir(k)} className="mo" style={{ fontSize: 11, padding: "12px 18px", background: pest === k ? "var(--ink)" : "transparent", color: pest === k ? "var(--paper)" : "var(--ink)" }}>{t}</button>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 72, minHeight: "44vh" }}>
        {pest === "resumen" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
            {[[String(RESUMEN.indice).replace(".", ","), "índice académico sobre 20"], [`${RESUMEN.ucAprobadas}/${RESUMEN.ucTotal}`, "unidades de crédito aprobadas"], [solvente ? "Solvente" : "Con deuda", solvente ? "puedes inscribirte" : `${vencidas.length} cuota vencida · paga para inscribirte`], [ABIERTO.nombre, `inscripción ${ABIERTO.ventana?.toLowerCase()}`]].map(([n, t], i) => (
              <div key={t} style={{ borderTop: `3px solid ${i === 2 && !solvente ? "var(--mat)" : "var(--ink)"}`, paddingTop: 10 }}>
                <p className="sa" style={{ fontSize: 44 }}>{n}</p><p className="mo" style={{ fontSize: 10.5, marginTop: 4 }}>{t}</p>
              </div>
            ))}
            <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
              <button className="btn btn-ink" onClick={() => ir(solvente ? "inscripcion" : "pagos")}><span>{solvente ? `Inscribir ${ABIERTO.nombre}` : "Ponerme al día"}</span><span>→</span></button>
              <button className="btn btn-line" onClick={() => ir("constancias")}><span>Pedir una constancia</span><span>→</span></button>
            </div>
          </div>
        )}

        {pest === "inscripcion" && (<>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 20 }}>
            {LAPSOS.map((x) => <button key={x.id} onClick={() => { setLapso(x.id); history.replaceState(null, "", `?s=inscripcion&l=${x.id}`); }} className="mo" aria-pressed={lapso === x.id}
              style={{ fontSize: 10.5, padding: "7px 12px", border: "1px solid var(--ink)", background: lapso === x.id ? "var(--ink)" : "transparent", color: lapso === x.id ? "var(--paper)" : "var(--ink)" }}>{x.nombre} · {x.estado}</button>)}
          </div>
          <p className="mo mut" style={{ fontSize: 10.5, marginBottom: 10 }}>{L.semestre}.º semestre · {L.estado === "inscripción" ? `ventana de inscripción: ${L.ventana}` : L.estado}</p>
          {L.materias.map((m) => {
            const elegida = L.estado === "inscripción" ? insc.secciones[m.cod] : m.secciones[0].s;
            const bloqueada = L.estado !== "inscripción" || !!insc.confirmada;
            return (
              <div key={m.cod} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 16, borderTop: "1px solid var(--ink)", padding: "14px 0", opacity: L.estado === "inscripción" && !elegida ? 0.7 : 1 }}>
                <div>
                  <p className="mo mut" style={{ fontSize: 10 }}>{m.cod} · {m.uc} UC · {m.tipo}</p>
                  <p className="sc" style={{ fontSize: 24, marginTop: 4 }}>{m.nombre}</p>
                  {L.estado === "inscripción" ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                      {m.secciones.map((s) => {
                        const on = elegida === s.s, lleno = s.cupos === 0;
                        return <button key={s.s} disabled={bloqueada || lleno} onClick={() => setInsc({ ...insc, secciones: { ...insc.secciones, [m.cod]: s.s } })} aria-pressed={on}
                          style={{ textAlign: "left", border: "1px solid var(--ink)", padding: "8px 10px", background: on ? "var(--pig)" : "transparent", opacity: lleno ? 0.4 : 1, fontSize: 13 }}>
                          <span className="mo" style={{ fontSize: 10, display: "block" }}>Sección {s.s} · {lleno ? "sin cupos" : `${s.cupos} cupos`}</span>{s.horario} · {s.aula} · {s.prof}</button>;
                      })}
                    </div>
                  ) : <p style={{ fontSize: 14, color: "var(--body)", marginTop: 4 }}>Sección {m.secciones[0].s} · {m.secciones[0].horario} · {m.secciones[0].aula} · {m.secciones[0].prof}</p>}
                </div>
                <div style={{ textAlign: "right", alignSelf: "center" }}>
                  {L.estado === "cerrado" ? <><p className="sa" style={{ fontSize: 36 }}>{m.nota}</p><p className="mo mut" style={{ fontSize: 10 }}>sobre 20</p></>
                    : L.estado === "en curso" ? <p className="mo" style={{ fontSize: 10.5 }}>En curso</p>
                    : <button disabled={bloqueada} onClick={() => { const s = { ...insc.secciones }; if (s[m.cod]) delete s[m.cod]; else s[m.cod] = m.secciones.find((x) => x.cupos > 0)?.s ?? ""; setInsc({ ...insc, secciones: s }); }}
                        className="mo" style={{ fontSize: 10.5, borderBottom: "1px solid var(--ink)", opacity: bloqueada ? 0.4 : 1 }}>{elegida ? "Retirar" : "Agregar"}</button>}
                </div>
              </div>
            );
          })}
          {L.estado === "inscripción" && (
            <div style={{ borderTop: "1px solid var(--ink)", paddingTop: 16, display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ minWidth: 220, flex: 1 }}>
                <p className="mo" style={{ fontSize: 11 }}>{uc} de {MAX_UC} UC</p>
                <div style={{ height: 6, background: "#d8d4cc", marginTop: 6 }}><div style={{ width: `${Math.min(100, (uc / MAX_UC) * 100)}%`, height: "100%", background: uc > MAX_UC ? "var(--mat)" : "var(--ink)" }} /></div>
                {!solvente && <p className="mo" style={{ fontSize: 10.5, marginTop: 8, color: "var(--mat)" }}>Tienes una cuota vencida: págala para confirmar la inscripción</p>}
              </div>
              {insc.confirmada ? (
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  {qr && <img src={qr} alt="Código QR del comprobante de inscripción" width={96} height={96} />}
                  <div><p className="sc" style={{ fontSize: 24 }}>Inscripción confirmada</p><p className="mo mut" style={{ fontSize: 10.5 }}>Comprobante {insc.confirmada} · también en la app</p>
                    <button className="mo" style={{ fontSize: 10.5, marginTop: 6, borderBottom: "1px solid var(--ink)" }} onClick={() => setInsc({ ...insc, confirmada: undefined })}>Modificar dentro de la ventana</button></div>
                </div>
              ) : (
                <button className="btn btn-ink" disabled={!solvente || uc === 0 || uc > MAX_UC} onClick={() => setInsc({ ...insc, confirmada: `INS-${ABIERTO.id}-0417` })} style={{ opacity: !solvente || uc === 0 || uc > MAX_UC ? 0.35 : 1 }}>
                  <span>Confirmar inscripción</span><span>→</span>
                </button>
              )}
            </div>
          )}
        </>)}

        {pest === "pagos" && (<>
          <p className="lead" style={{ maxWidth: 640 }}>{BECA.nombre}: cubre el {BECA.cubre} % de cada cuota del semestre. Pagas desde aquí y Administración verifica la referencia en un día hábil.</p>
          <div style={{ marginTop: 20 }}>
            {cuotas.map((q) => {
              const col = q.estado === "vencida" ? "var(--mat)" : q.estado === "pagada" ? "var(--cod)" : q.estado === "en verificación" ? "var(--ond)" : "var(--ink)";
              const marcable = q.estado === "vencida" || q.estado === "pendiente";
              const on = !!pago?.ids.includes(q.id);
              return (
                <label key={q.id} style={{ display: "grid", gridTemplateColumns: "28px minmax(0,1fr) auto", gap: 14, borderTop: "1px solid var(--ink)", padding: "14px 0", alignItems: "center", cursor: marcable ? "pointer" : "default" }}>
                  <input type="checkbox" disabled={!marcable} checked={on} onChange={() => setPago((p) => { const ids = p?.ids ?? []; return { metodo: p?.metodo ?? METODOS[0], ref: p?.ref ?? "", ids: on ? ids.filter((x) => x !== q.id) : [...ids, q.id] }; })} style={{ width: 20, height: 20, accentColor: "var(--ink)" }} />
                  <span><span style={{ fontSize: 16, display: "block" }}>{q.concepto} · {q.lapso}</span><span className="mo mut" style={{ fontSize: 10 }}>vence el {fecha(q.vence)}{q.ref ? ` · ref. ${q.ref}` : ""}</span></span>
                  <span style={{ textAlign: "right" }}><span className="sa" style={{ fontSize: 24, display: "block" }}>{usd(q.monto)}</span><span className="mo" style={{ fontSize: 10 }}><span style={{ color: col }}>●</span> {q.estado}</span></span>
                </label>
              );
            })}
          </div>
          <div style={{ borderTop: "1px solid var(--ink)", paddingTop: 16, display: "grid", gap: 14, maxWidth: 640 }}>
            <p className="mo" style={{ fontSize: 11 }}>Por pagar: {usd(deuda.reduce((n, q) => n + q.monto, 0))} · elegidas: {usd(cuotas.filter((q) => pago?.ids.includes(q.id)).reduce((n, q) => n + q.monto, 0))}</p>
            {pago && pago.ids.length > 0 && (<>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {METODOS.map((m) => <button key={m} onClick={() => setPago({ ...pago, metodo: m })} aria-pressed={pago.metodo === m} className="mo" style={{ fontSize: 10.5, padding: "7px 12px", border: "1px solid var(--ink)", background: pago.metodo === m ? "var(--ink)" : "transparent", color: pago.metodo === m ? "var(--paper)" : "var(--ink)" }}>{m}</button>)}
              </div>
              {pago.metodo.includes("caja") ? <p style={{ fontSize: 15, color: "var(--body)" }}>Lleva tu carnet a la caja, planta baja, PB-08, de lunes a viernes de 8:00 a 16:00.</p> : (<>
                <p style={{ fontSize: 15, color: "var(--body)" }}>{pago.metodo === "Pago móvil" ? "Banco de ejemplo · RIF J-00000000-0 · teléfono de ejemplo. Usa tu carnet como concepto." : "Cuenta de ejemplo de Universidad Matriz. Usa tu carnet como concepto."}</p>
                <label className="mo mut" htmlFor="ref" style={{ fontSize: 10.5 }}>Número de referencia del pago</label>
                <input id="ref" value={pago.ref} onChange={(e) => setPago({ ...pago, ref: e.target.value.replace(/[^0-9-]/g, "") })} inputMode="numeric" placeholder="Últimos 6 dígitos" style={{ border: "1px solid var(--ink)", padding: "12px 14px", fontSize: 16, fontFamily: "Geist", background: "#fff", marginTop: -8 }} />
                <button className="btn btn-ink" disabled={pago.ref.length < 6} style={{ opacity: pago.ref.length < 6 ? 0.35 : 1 }}
                  onClick={() => { setCuotas(cuotas.map((q) => pago.ids.includes(q.id) ? { ...q, estado: "en verificación", ref: `${pago.metodo === "Pago móvil" ? "PM" : "TR"} ${pago.ref}` } : q)); setPago(null); }}>
                  <span>Reportar pago</span><span>→</span></button>
              </>)}
            </>)}
            <p className="mo mut" style={{ fontSize: 10.5 }}>Prototipo de tesis: no se procesa ningún pago real. Los datos bancarios son de ejemplo.</p>
          </div>
        </>)}

        {pest === "constancias" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
            {CONSTANCIAS.map((k) => {
              const ya = pedidas[k.id], inmediata = k.plazo === "Al instante";
              return (
                <div key={k.id} style={{ background: "#fff", padding: 18, borderTop: "3px solid var(--ink)", display: "flex", flexDirection: "column" }}>
                  <p className="sc" style={{ fontSize: 26 }}>{k.nombre}</p>
                  <p style={{ fontSize: 14, color: "var(--body)", marginTop: 6 }}>{k.uso}</p>
                  <p className="mo mut" style={{ fontSize: 10, marginTop: 10 }}>{k.plazo} · {k.costo ? usd(k.costo) : "sin costo"} · con código QR de verificación</p>
                  <div style={{ marginTop: "auto", paddingTop: 14 }}>
                    {inmediata ? <Link href={`/cuenta/constancia/${k.id}`} className="btn btn-ink" style={{ width: "100%" }}><span>Generar y descargar</span><span>↓</span></Link>
                      : ya ? <p className="mo" style={{ fontSize: 10.5 }}>Pedida el {ya} · te avisamos en la app cuando esté lista</p>
                      : <button className="btn btn-line" style={{ width: "100%" }} onClick={() => setPedidas({ ...pedidas, [k.id]: new Date().toLocaleDateString("es-VE") })}><span>Pedir</span><span>→</span></button>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
