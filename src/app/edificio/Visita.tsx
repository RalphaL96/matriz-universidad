"use client";
import { useState } from "react";
import { VISITAS } from "@/lib/contenido";
import Campo, { campo } from "@/components/Campo";
import Confirmacion, { folio as mk, guardar } from "@/components/Confirmacion";

// Visita guiada con calendario y confirmación, sin escribir un correo (hallazgo 8).
export default function Visita() {
  const [d, setD] = useState<string | null>(null);
  const [v, setV] = useState({ nombre: "", correo: "", personas: "2" });
  const [err, setErr] = useState("");
  const [f, setF] = useState<string | null>(null);
  if (f) return <Confirmacion folio={f} titulo="Visita apartada">{d}, para {v.personas} {v.personas === "1" ? "persona" : "personas"}. Te esperamos en la recepción del Ágora; llega 10 minutos antes. Te escribimos a {v.correo} con el recordatorio.</Confirmacion>;
  const st = campo(true);
  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!d) return setErr("Elige una fecha.");
    if (v.nombre.trim().length < 3) return setErr("Escribe tu nombre para la lista de la visita.");
    if (!/^\S+@\S+\.\S+$/.test(v.correo)) return setErr("Revisa el correo: falta la arroba o el dominio.");
    const n = mk("VIS"); guardar("um-visitas", { ...v, dia: d, folio: n }); setF(n);
  };
  return (
    <form onSubmit={enviar} noValidate style={{ marginTop: 28 }}>
      <div role="radiogroup" aria-label="Fecha de la visita" className="chips">
        {VISITAS.map((x) => <button type="button" key={x} role="radio" aria-checked={d === x} className="chip" onClick={() => { setD(x); setErr(""); }}>{x}</button>)}
      </div>
      <div className="field-row" style={{ marginTop: 20, maxWidth: 960 }}>
        <Campo label="Nombre" id="vis-nombre"><input id="vis-nombre" style={st} value={v.nombre} onChange={(e) => setV({ ...v, nombre: e.target.value })} autoComplete="name" /></Campo>
        <Campo label="Correo" id="vis-correo"><input id="vis-correo" type="email" style={st} value={v.correo} onChange={(e) => setV({ ...v, correo: e.target.value })} autoComplete="email" /></Campo>
        <Campo label="Personas" id="vis-personas"><select id="vis-personas" style={st} value={v.personas} onChange={(e) => setV({ ...v, personas: e.target.value })}>{["1", "2", "3", "4", "5"].map((n) => <option key={n} style={{ color: "#000" }}>{n}</option>)}</select></Campo>
      </div>
      {err && <p role="alert" style={{ color: "#ff8fd3", fontSize: 14, marginTop: 10 }}>{err}</p>}
      <button type="submit" className="btn btn-paper" style={{ marginTop: 20 }}><span>Apartar visita</span><span>→</span></button>
    </form>
  );
}
