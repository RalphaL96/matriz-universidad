"use client";
import { useState } from "react";
import Campo, { campo } from "./Campo";
import Confirmacion, { folio as mkFolio, guardar } from "./Confirmacion";

// Formulario corto con confirmación (visita, entrevista de prensa, solicitud de aliado, aviso de convocatorias).
// Reemplaza los «escríbenos a un correo» (hallazgo 8).
export type Def = { id: string; label: string; tipo?: "text" | "email" | "tel" | "textarea" | "select"; opciones?: string[]; requerido?: boolean; valor?: string };
export default function Formulario({ campos, enviar, clave, prefijo, titulo, gracias, dark = false, color }: {
  campos: Def[]; enviar: string; clave: string; prefijo: string; titulo: string; gracias: string; dark?: boolean; color?: string;
}) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(campos.map((c) => [c.id, c.valor ?? ""])));
  const [err, setErr] = useState<Record<string, string>>({});
  const [f, setF] = useState<string | null>(null);
  const val = (c: Def, x: string) => {
    if (c.requerido && !x.trim()) return c.tipo === "select" ? "Elige una opción." : "Este dato hace falta para responderte.";
    if (c.tipo === "email" && x && !/^\S+@\S+\.\S+$/.test(x)) return "Revisa el correo: falta la arroba o el dominio.";
    return "";
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const es = Object.fromEntries(campos.map((c) => [c.id, val(c, v[c.id])]).filter(([, m]) => m));
    setErr(es);
    if (Object.keys(es).length) return;
    const n = mkFolio(prefijo); guardar(clave, { ...v, folio: n, fecha: new Date().toISOString() }); setF(n);
  };
  if (f) return <Confirmacion folio={f} titulo={titulo} color={color}>{gracias}{v.correo ? ` Te escribimos a ${v.correo}.` : ""}</Confirmacion>;
  const st = campo(dark);
  return (
    <form onSubmit={submit} noValidate style={{ marginTop: 24, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18, maxWidth: 960 }}>
      {campos.map((c) => (
        <div key={c.id} style={c.tipo === "textarea" ? { gridColumn: "1 / -1" } : undefined}>
          <Campo label={c.label + (c.requerido ? "" : " (opcional)")} id={`${clave}-${c.id}`} error={err[c.id]}>
            {c.tipo === "textarea" ? (
              <textarea id={`${clave}-${c.id}`} rows={4} style={st} value={v[c.id]} onChange={(e) => setV({ ...v, [c.id]: e.target.value })} aria-invalid={!!err[c.id]} />
            ) : c.tipo === "select" ? (
              <select id={`${clave}-${c.id}`} style={st} value={v[c.id]} onChange={(e) => setV({ ...v, [c.id]: e.target.value })} aria-invalid={!!err[c.id]}>
                <option value="">Elige</option>
                {c.opciones?.map((o) => <option key={o} value={o} style={{ color: "#000" }}>{o}</option>)}
              </select>
            ) : (
              <input id={`${clave}-${c.id}`} type={c.tipo ?? "text"} style={st} value={v[c.id]} onChange={(e) => { setV({ ...v, [c.id]: e.target.value }); if (err[c.id]) setErr({ ...err, [c.id]: "" }); }} onBlur={(e) => { const m = val(c, e.target.value); setErr({ ...err, [c.id]: m }); }} aria-invalid={!!err[c.id]} autoComplete={c.tipo === "email" ? "email" : c.id === "nombre" ? "name" : undefined} />
            )}
          </Campo>
        </div>
      ))}
      <div style={{ gridColumn: "1 / -1" }}><button type="submit" className={`btn ${dark ? "btn-paper" : "btn-ink"}`} style={color ? { background: color, color: "var(--ink)" } : undefined}><span>{enviar}</span><span>→</span></button></div>
    </form>
  );
}
