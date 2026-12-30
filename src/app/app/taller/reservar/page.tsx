"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { fac } from "@/lib/data";
import { useLocal, hhmm, ALUMNA, type Reserva } from "@/lib/store";
import { listo, sonar } from "@/lib/sonar";

// Reservar una máquina paso a paso: 1 máquina → 2 día → 3 hora → 4 listo.
// Cada paso se puede abrir por URL (?paso=2&maq=Serigrafía&dia=J 14&h=4-7) para las capturas del manual.
const F = fac("pigmento")!;
const CERT: Record<string, "ok" | "pend" | "lock" | "none"> = { "Serigrafía": "ok", "Riso": "ok", "Offset": "none", "Grabado en metal": "lock", "Plotter de corte": "ok" };
const DIAS = [["L 11", "Lunes"], ["M 12", "Martes"], ["M 13", "Miércoles"], ["J 14", "Jueves"], ["V 15", "Viernes"]];
const OCUP: Record<string, number[]> = { "L 11": [0, 1, 6, 7, 8], "M 12": [2, 3, 4, 10, 11], "M 13": [0, 1, 2, 3, 12, 13], "J 14": [0, 1, 2, 3, 8, 9, 14, 15], "V 15": [4, 5, 6, 7] };
const PASOS = ["Máquina", "Día", "Hora", "Listo"];
const SLOTS = 16;

export default function Reservar() {
  const [, setReservas] = useLocal<Reserva[]>("um-reservas", []);
  const [paso, setPaso] = useState(1);
  const [maq, setMaq] = useState("");
  const [dia, setDia] = useState("");
  const [sel, setSel] = useState<number[]>([]);
  const [qr, setQr] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const m = q.get("maq"), d = q.get("dia"), h = q.get("h"), p = Number(q.get("paso"));
    if (m) setMaq(m); if (d) setDia(d);
    if (h) { const [a, b] = h.split("-").map(Number); setSel(Array.from({ length: b - a + 1 }, (_, i) => a + i)); }
    if (p >= 1 && p <= 4) setPaso(p);
  }, []);
  useEffect(() => {
    if (paso !== 4 || !sel.length) return;
    QRCode.toDataURL(`UM|${ALUMNA.id}|${maq}|${dia}|${Math.min(...sel)}`, { margin: 1, width: 320, color: { dark: "#0e0e13", light: "#ffffff" } }).then(setQr);
  }, [paso, maq, dia, sel]);

  const ocup = useMemo(() => new Set(OCUP[dia] ?? []), [dia]);
  const libres = (d: string) => SLOTS - (OCUP[d]?.length ?? 0);
  const toggle = (i: number) => {
    if (ocup.has(i)) return; setMsg("");
    if (!sel.length) return setSel([i]);
    const lo = Math.min(...sel, i), hi = Math.max(...sel, i);
    const r = Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);
    if (r.some((x) => ocup.has(x))) return setSel([i]);
    if (r.length > 4) return setMsg("Puedes reservar hasta 2 horas seguidas.");
    setSel(r);
  };
  const confirmar = () => {
    setReservas((r) => [...r, { id: crypto.randomUUID(), maquina: maq, dia, desde: Math.min(...sel), hasta: Math.max(...sel) + 1 }]);
    setPaso(4);
    sonar(listo(F.id));
  };
  const m = F.maquinas.find((x) => x.nombre === maq);
  const diaLargo = DIAS.find(([k]) => k === dia)?.[1] ?? "";

  return (
    <main style={{ padding: "52px 20px 104px", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        {paso > 1 && paso < 4 ? <button className="mo" style={{ fontSize: 11 }} onClick={() => setPaso(paso - 1)}>← Atrás</button> : <Link href="/app/taller" className="mo" style={{ fontSize: 11 }}>← Taller</Link>}
        <span className="mo mut" style={{ fontSize: 10.5 }}>Paso {paso} de 4</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4, marginTop: 14 }} aria-hidden>
        {PASOS.map((p, i) => <div key={p}><div style={{ height: 4, background: i < paso ? "var(--pig)" : "#d8d4cc" }} /><span className="mo" style={{ fontSize: 9, color: i < paso ? "var(--ink)" : "var(--mut)" }}>{p}</span></div>)}
      </div>

      {paso === 1 && (<>
        <h1 className="sa" style={{ fontSize: 34, marginTop: 24 }}>¿Qué máquina?</h1>
        <p className="mo mut" style={{ fontSize: 10.5, marginTop: 6 }}>Taller de {F.nombre} · nivel {F.nivel}. Solo reservas las que tienes certificadas.</p>
        <div style={{ marginTop: 14 }}>
          {F.maquinas.map((x) => {
            const c = CERT[x.nombre] ?? "none", ok = c === "ok";
            return (
              <button key={x.nombre} disabled={!ok} onClick={() => { setMaq(x.nombre); setSel([]); setPaso(2); }}
                style={{ width: "100%", textAlign: "left", borderTop: "1px solid var(--ink)", padding: "14px 0", display: "grid", gridTemplateColumns: "1fr auto", gap: 8, opacity: ok ? 1 : 0.45 }}>
                <span><span style={{ fontSize: 16, display: "block" }}>{x.nombre}</span><span className="mo mut" style={{ fontSize: 9.5 }}>{x.detalle} · nivel {x.nivel}</span></span>
                <span className="mo" style={{ fontSize: 10, alignSelf: "center" }}>{ok ? "→" : c === "lock" ? "pide nivel 2" : "certifícate"}</span>
              </button>
            );
          })}
          <div style={{ borderTop: "1px solid var(--ink)" }} />
        </div>
      </>)}

      {paso === 2 && (<>
        <h1 className="sa" style={{ fontSize: 34, marginTop: 24 }}>¿Qué día?</h1>
        <p className="mo mut" style={{ fontSize: 10.5, marginTop: 6 }}>{maq} · semana del 11 de enero</p>
        <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
          {DIAS.map(([k, l]) => {
            const n = libres(k);
            return (
              <button key={k} onClick={() => { setDia(k); setSel([]); setPaso(3); }} style={{ display: "grid", gridTemplateColumns: "60px 1fr auto", alignItems: "center", gap: 10, background: "#fff", padding: "14px 12px", textAlign: "left" }}>
                <span className="sa" style={{ fontSize: 24 }}>{k.split(" ")[1]}</span>
                <span><span style={{ fontSize: 15, display: "block" }}>{l}</span><span style={{ display: "flex", gap: 2, marginTop: 6 }}>{Array.from({ length: SLOTS }, (_, i) => <span key={i} style={{ width: 8, height: 8, background: OCUP[k]?.includes(i) ? "#d8d4cc" : "var(--pig)" }} />)}</span></span>
                <span className="mo" style={{ fontSize: 10 }}>{n / 2} h libres</span>
              </button>
            );
          })}
        </div>
      </>)}

      {paso === 3 && (<>
        <h1 className="sa" style={{ fontSize: 34, marginTop: 24 }}>¿A qué hora?</h1>
        <p className="mo mut" style={{ fontSize: 10.5, marginTop: 6 }}>{maq} · {diaLargo} {dia.split(" ")[1]} · toca el inicio y el final, hasta 2 horas</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginTop: 16 }}>
          {Array.from({ length: SLOTS }, (_, i) => {
            const o = ocup.has(i), s = sel.includes(i);
            return <button key={i} onClick={() => toggle(i)} disabled={o} aria-label={`${hhmm(i)} ${o ? "ocupado" : s ? "elegido" : "libre"}`}
              className="mo" style={{ padding: "12px 0", fontSize: 11, background: s ? "var(--pig)" : o ? "transparent" : "#fff", color: o ? "var(--mut)" : "var(--ink)", border: o ? "1px dashed #c9c4bb" : "none", textDecoration: o ? "line-through" : "none" }}>{hhmm(i)}</button>;
          })}
        </div>
        {msg && <p className="mo" style={{ fontSize: 10.5, marginTop: 10 }}>{msg}</p>}
        <div style={{ marginTop: "auto", paddingTop: 20 }}>
          {sel.length > 0 && <p className="mo" style={{ fontSize: 10.5, marginBottom: 8 }}>{maq} · {diaLargo} · {hhmm(Math.min(...sel))} a {hhmm(Math.max(...sel) + 1)} · {sel.length * 30} min</p>}
          <button className="btn btn-ink" disabled={!sel.length} onClick={confirmar} style={{ width: "100%", opacity: sel.length ? 1 : 0.35 }}><span>Confirmar reserva</span><span>→</span></button>
        </div>
      </>)}

      {paso === 4 && sel.length > 0 && (
        <div className="dark" style={{ margin: "24px -20px -104px", padding: "28px 20px 120px", flex: 1 }}>
          <p className="mo" style={{ fontSize: 11, color: "var(--pig)" }}>Reserva confirmada</p>
          <h1 className="sa" style={{ fontSize: 34, marginTop: 8 }}>{maq}</h1>
          <p className="mo" style={{ fontSize: 11, marginTop: 6 }}>{diaLargo} {dia.split(" ")[1]} de enero · {hhmm(Math.min(...sel))} a {hhmm(Math.max(...sel) + 1)}</p>
          <p className="mo mut" style={{ fontSize: 10.5, marginTop: 4 }}>{m?.detalle} · taller de {F.nombre}, nivel {F.nivel}</p>
          <div style={{ background: "#fff", padding: 14, width: 200, marginTop: 20 }}>{qr && <img src={qr} alt="Código QR de la reserva" style={{ width: "100%", display: "block" }} />}</div>
          <p className="mo" style={{ fontSize: 10.5, marginTop: 12, maxWidth: 280 }}>Pasa el carnet por el lector de la puerta del taller. La máquina se libera si no llegas en 15 minutos.</p>
          <div style={{ display: "grid", gap: 8, marginTop: 20 }}>
            <Link href="/app/ruta" className="btn" style={{ background: "var(--pig)", color: "var(--ink)" }}><span>Cómo llegar al taller</span><span>→</span></Link>
            <Link href="/app" className="btn btn-line" style={{ color: "var(--paper)", borderColor: "var(--paper)" }}><span>Verla en Hoy</span><span>→</span></Link>
          </div>
        </div>
      )}
    </main>
  );
}
