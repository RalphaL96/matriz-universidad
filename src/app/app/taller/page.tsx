"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { fac } from "@/lib/data";
import { useLocal, hhmm, type Reserva } from "@/lib/store";
import { APP, listo, sonar } from "@/lib/sonar";

type Cert = "ok" | "pend" | "lock" | "none";
const F = fac("pigmento")!;
const INICIAL: Record<string, Cert> = { "Serigrafía": "ok", "Riso": "ok", "Offset": "none", "Grabado en metal": "lock", "Plotter de corte": "ok" };
const DIAS = ["L 11", "M 12", "M 13", "J 14", "V 15"];
const OCUP: Record<string, number[]> = { "L 11": [0, 1, 6, 7, 8], "M 12": [2, 3, 4, 10, 11], "M 13": [0, 1, 2, 3, 12, 13], "J 14": [0, 1, 2, 3, 8, 9, 14, 15], "V 15": [4, 5, 6, 7] };

export default function Taller() {
  const [cert, setCert] = useLocal<Record<string, Cert>>("um-cert", INICIAL);
  const [reservas, setReservas] = useLocal<Reserva[]>("um-reservas", []);
  const [maq, setMaq] = useState("Serigrafía");
  const [dia, setDia] = useState("J 14");
  const [sel, setSel] = useState<number[]>([]);
  const [msg, setMsg] = useState("");
  const mias = reservas.filter((r) => r.dia === dia && r.maquina === maq).flatMap((r) => Array.from({ length: r.hasta - r.desde }, (_, i) => r.desde + i));
  const ocup = useMemo(() => new Set([...(OCUP[dia] ?? []), ...mias]), [dia, mias]);
  const puede = cert[maq] === "ok";

  const toggle = (i: number) => {
    if (ocup.has(i)) return;
    setMsg("");
    if (sel.length === 0) return setSel([i]);
    const lo = Math.min(...sel, i), hi = Math.max(...sel, i);
    const rango = Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);
    if (rango.some((x) => ocup.has(x))) return setSel([i]);
    if (rango.length > 4) return setMsg("Puedes reservar hasta 2 horas seguidas.");
    setSel(rango);
  };
  const reservar = () => {
    const desde = Math.min(...sel), hasta = Math.max(...sel) + 1;
    setReservas((r) => [...r, { id: crypto.randomUUID(), maquina: maq, dia, desde, hasta }]);
    setMsg(`Reservado: ${maq}, ${dia}, ${hhmm(desde)} a ${hhmm(hasta)}. Lo ves en Hoy.`);
    sonar(listo(F.id));
    setSel([]);
  };
  const chip = (s: Cert) =>
    s === "ok" ? <span style={{ background: "var(--pig)", padding: "3px 6px" }} aria-label="certificada">✓</span>
    : s === "pend" ? <span style={{ border: "1px solid var(--ink)", padding: "2px 6px" }} aria-label="inducción pendiente">◷</span>
    : s === "lock" ? <span style={{ border: "1px solid var(--mut)", color: "var(--mut)", padding: "2px 6px" }} aria-label="bloqueada">—</span>
    : <span style={{ border: "1px dashed var(--ink)", padding: "2px 6px" }} aria-label="sin certificar">+</span>;
  const detalle = (s: Cert) => (s === "ok" ? "vigente · jun 2027" : s === "pend" ? "inducción · 20 ene" : s === "lock" ? "pide nivel 2" : "sin certificar");

  return (
    <main style={{ padding: "52px 20px 24px" }}>
      <h1 className="sa" style={{ fontSize: 40 }}>Taller</h1>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 8 }}>Nivel {F.nivel} · {F.nombre}</p>
      <Link href="/app/taller/reservar" className="btn btn-ink" style={{ width: "100%", marginTop: 16 }}><span>Reservar una máquina</span><span>→</span></Link>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 24 }}>Tus certificaciones · toca una máquina</p>
      <div style={{ marginTop: 6 }}>
        {F.maquinas.map((m) => {
          const s = cert[m.nombre] ?? "none";
          return (
            <button key={m.nombre} onClick={() => { setMaq(m.nombre); setSel([]); setMsg(""); }} aria-pressed={maq === m.nombre}
              style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr auto 30px", gap: 10, alignItems: "center", borderTop: "1px solid var(--ink)", padding: "10px 0", textAlign: "left", background: maq === m.nombre ? "#fff" : "transparent", paddingInline: maq === m.nombre ? 8 : 0 }}>
              <span style={{ fontSize: 14.5, color: s === "lock" ? "var(--mut)" : "var(--ink)" }}>{m.nombre}</span>
              <span className="mo mut" style={{ fontSize: 9.5 }}>{detalle(s)}</span>
              <span className="mo" style={{ fontSize: 10, textAlign: "right" }}>{chip(s)}</span>
            </button>
          );
        })}
        <div style={{ borderTop: "1px solid var(--ink)" }} />
      </div>

      {puede ? (
        <section aria-label={`Reservar ${maq}`}>
          <p className="mo mut" style={{ fontSize: 10.5, marginTop: 24 }}>Reservar · {maq}</p>
          <div style={{ display: "flex", border: "1px solid var(--ink)", marginTop: 8 }}>
            {DIAS.map((d) => <button key={d} className="mo" onClick={() => { setDia(d); setSel([]); }} aria-pressed={dia === d} style={{ flex: 1, padding: "8px 0", fontSize: 10, background: dia === d ? "var(--ink)" : "transparent", color: dia === d ? "#fff" : "var(--ink)" }}>{d}</button>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(16, 1fr)", gap: 2, marginTop: 12 }}>
            {Array.from({ length: 16 }, (_, i) => {
              const o = ocup.has(i), s = sel.includes(i), m = mias.includes(i);
              return <button key={i} onClick={() => toggle(i)} disabled={o} aria-label={`${hhmm(i)} ${o ? (m ? "tu reserva" : "ocupado") : s ? "elegido" : "libre"}`}
                style={{ height: 30, background: m ? "repeating-linear-gradient(45deg,var(--pig) 0 3px,transparent 3px 6px)" : o ? "var(--ink)" : s ? "var(--pig)" : "transparent", border: o && !m ? "0" : "1px solid var(--ink)" }} />;
            })}
          </div>
          <div className="mo mut" style={{ display: "flex", justifyContent: "space-between", fontSize: 9.5, marginTop: 6 }}><span>08:00</span><span>12:00</span><span>16:00</span></div>
          <div className="mo mut" style={{ display: "flex", gap: 14, fontSize: 9.5, marginTop: 8 }}><span>■ ocupado</span><span style={{ color: "var(--pig)" }}>■ tu franja</span><span>□ libre</span></div>
          <div className="mo" style={{ marginTop: 16 }}>
            {[["Franja", sel.length ? `${hhmm(Math.min(...sel))} – ${hhmm(Math.max(...sel) + 1)}` : "elige en la barra"], ["Incluye", "rasqueta, marco 50 × 70"], ["Tinta", "la traes tú"]].map(([a, b]) => (
              <div key={a} style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--ink)", padding: "11px 0", fontSize: 11 }}><span>{a}</span><span className="mut">{b}</span></div>
            ))}
          </div>
          <button className="btn btn-ink" disabled={!sel.length} onClick={reservar} style={{ width: "100%", marginTop: 12, opacity: sel.length ? 1 : 0.35 }}>
            <span>{sel.length ? `Reservar ${hhmm(Math.min(...sel))} – ${hhmm(Math.max(...sel) + 1)}` : "Reservar"}</span><span>→</span>
          </button>
        </section>
      ) : (
        <section style={{ marginTop: 24, border: "1px solid var(--ink)", padding: 16 }}>
          <p className="sc" style={{ fontSize: 24 }}>{maq}</p>
          <p style={{ fontSize: 14, marginTop: 8, lineHeight: 1.45 }}>
            {cert[maq] === "lock" ? "Esta máquina pide la certificación de nivel 2. Primero aprueba el nivel 1 de tu taller." : cert[maq] === "pend" ? "Ya estás inscrita en la inducción. Al aprobar la prueba podrás reservar." : "Para reservar necesitas la inducción y la prueba de esta máquina."}
          </p>
          {(cert[maq] ?? "none") === "none" && (
            <button className="btn btn-ink" style={{ marginTop: 14, width: "100%" }} onClick={() => { setCert({ ...cert, [maq]: "pend" }); sonar(APP.aviso); }}><span>Inscribirme en la inducción</span><span>→</span></button>
          )}
        </section>
      )}
      {msg && <p role="status" className="mo" style={{ marginTop: 12, fontSize: 11 }}>{msg}</p>}

      {reservas.length > 0 && (
        <section style={{ marginTop: 24 }}>
          <p className="mo mut" style={{ fontSize: 10.5 }}>Tus reservas</p>
          {reservas.map((r) => (
            <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--ink)", padding: "10px 0", marginTop: 4 }}>
              <span><span style={{ fontSize: 14 }}>{r.maquina}</span><br /><span className="mo mut" style={{ fontSize: 9.5 }}>{r.dia} · {hhmm(r.desde)} – {hhmm(r.hasta)}</span></span>
              <button className="mo" style={{ fontSize: 10, borderBottom: "1px solid var(--ink)" }} onClick={() => setReservas(reservas.filter((x) => x.id !== r.id))}>Cancelar</button>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
