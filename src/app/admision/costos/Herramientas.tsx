"use client";
import { useState } from "react";
import { FACULTADES, type FacId } from "@/lib/data";
import { BECAS, COSTOS } from "@/lib/contenido";
import Momento from "@/components/Momento";
import Campo, { campo } from "@/components/Campo";
import Confirmacion from "@/components/Confirmacion";

const usd = (n: number) => `${Math.round(n)} ${COSTOS.moneda}`;

export function Simulador() {
  const [fac, setFac] = useState<FacId>("pigmento");
  const [beca, setBeca] = useState<string>("");
  const b = BECAS.find((x) => x.nombre === beca);
  const sem = COSTOS.semestre[fac];
  const pagar = sem * (1 - (b?.cubre ?? 0));
  return (
    <Momento id="costos-simulador" style={{ marginTop: 32, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 40 }}>
      <div>
        <p className="mo mut" style={{ marginBottom: 10 }}>Facultad</p>
        <div className="chips" role="radiogroup" aria-label="Facultad">{FACULTADES.map((f) => <button key={f.id} role="radio" aria-checked={fac === f.id} className="chip" onClick={() => setFac(f.id)}><span className="sq" style={{ background: f.color }} />{f.nombre}</button>)}</div>
        <p className="mo mut" style={{ margin: "24px 0 10px" }}>Beca</p>
        <div className="chips" role="radiogroup" aria-label="Beca">
          <button role="radio" aria-checked={!beca} className="chip" onClick={() => setBeca("")}>Sin beca</button>
          {BECAS.map((x) => <button key={x.nombre} role="radio" aria-checked={beca === x.nombre} className="chip" onClick={() => setBeca(x.nombre)}>{x.nombre}</button>)}
        </div>
      </div>
      <div aria-live="polite">
        <p className="mo mut">Pagarías por semestre</p>
        <p className="sa" style={{ fontSize: "clamp(56px, 7vw, 96px)", color: "var(--pig)", marginTop: 8 }}>{usd(pagar)}</p>
        <p className="mo" style={{ marginTop: 12 }}>En {COSTOS.cuotas} cuotas de {usd(pagar / COSTOS.cuotas)}</p>
        {b && <p className="mo mut" style={{ marginTop: 8, fontSize: 11 }}>{b.nombre}: {b.requisito}</p>}
      </div>
    </Momento>
  );
}

export function Pago() {
  const [metodo, setMetodo] = useState<"Pago móvil" | "Transferencia">("Pago móvil");
  const [f, setF] = useState(""); const [ref, setRef] = useState(""); const [err, setErr] = useState(""); const [ok, setOk] = useState(false);
  const st = campo(false);
  if (ok) return <Confirmacion folio={f.toUpperCase()} titulo="Pago de inscripción registrado">Recibimos la referencia {ref}. Cuando el banco confirme el pago, tu inscripción aparece como pagada en la app MATRIZ y te llega un correo con el recibo.</Confirmacion>;
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (!/^UM-2028-\d{4}$/i.test(f.trim())) return setErr("El folio tiene la forma UM-2028-0000. Lo encuentras en el correo de tu postulación."); if (!ref.trim()) return setErr("Escribe la referencia del pago."); setOk(true); }} style={{ marginTop: 28, maxWidth: 960 }}>
      <div className="chips" role="radiogroup" aria-label="Método de pago">
        {(["Pago móvil", "Transferencia"] as const).map((m) => <button type="button" key={m} role="radio" aria-checked={metodo === m} className="chip" onClick={() => setMetodo(m)}>{m}</button>)}
      </div>
      <p className="mo mut" style={{ marginTop: 16, fontSize: 11 }}>Monto · {COSTOS.inscripcion} {COSTOS.moneda} · datos bancarios de MATRIZ por definir en esta etapa del proyecto</p>
      <div className="field-row" style={{ marginTop: 20 }}>
        <Campo label="Folio de tu postulación" id="pago-folio"><input id="pago-folio" style={st} value={f} onChange={(e) => { setF(e.target.value); setErr(""); }} placeholder="UM-2028-0000" /></Campo>
        <Campo label={`Referencia del ${metodo.toLowerCase()}`} id="pago-ref"><input id="pago-ref" style={st} value={ref} onChange={(e) => { setRef(e.target.value); setErr(""); }} inputMode="numeric" /></Campo>
      </div>
      {err && <p role="alert" style={{ color: "var(--mat)", fontSize: 14, marginTop: 10 }}>{err}</p>}
      <button type="submit" className="btn btn-ink" style={{ marginTop: 20 }}><span>Registrar pago</span><span>→</span></button>
    </form>
  );
}
