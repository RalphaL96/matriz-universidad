"use client";
import { useEffect, useState } from "react";
import { FACULTADES } from "@/lib/data";

type Err = Partial<Record<"nombre" | "correo" | "facultad" | "carrera", string>>;
const field: React.CSSProperties = { width: "100%", padding: "14px 12px", background: "transparent", border: "1px solid rgba(255,255,255,.5)", color: "#fff", fontSize: 16, fontFamily: "Geist" };

export default function Postular() {
  const [v, setV] = useState({ nombre: "", correo: "", telefono: "", facultad: "", carrera: "", carpeta: "" });
  const [err, setErr] = useState<Err>({});
  const [folio, setFolio] = useState<string | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setV((x) => ({ ...x, facultad: q.get("facultad") ?? "", carrera: q.get("carrera") ?? "" }));
  }, []);
  const f = FACULTADES.find((x) => x.id === v.facultad);
  const check = (k: keyof Err, val: string) => {
    let m = "";
    if (k === "nombre" && val.trim().length < 3) m = "Escribe tu nombre completo.";
    if (k === "correo" && !/^\S+@\S+\.\S+$/.test(val)) m = "Revisa el correo: falta la arroba o el dominio.";
    if (k === "facultad" && !val) m = "Elige una facultad.";
    if (k === "carrera" && !val) m = "Elige una carrera.";
    setErr((e) => ({ ...e, [k]: m || undefined }));
    return !m;
  };
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setV({ ...v, [k]: e.target.value, ...(k === "facultad" ? { carrera: "" } : {}) });
    if (err[k as keyof Err]) setErr({ ...err, [k]: undefined });
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = (["nombre", "correo", "facultad", "carrera"] as const).map((k) => check(k, v[k])).every(Boolean);
    if (!ok) return;
    const n = `UM-2028-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const prev = JSON.parse(localStorage.getItem("um-postulaciones") ?? "[]");
    localStorage.setItem("um-postulaciones", JSON.stringify([...prev, { ...v, folio: n, fecha: new Date().toISOString() }]));
    setFolio(n);
  };
  if (folio)
    return (
      <div style={{ marginTop: 28, maxWidth: 640 }} role="status">
        <p className="mo" style={{ color: f?.color }}>Postulación recibida · {folio}</p>
        <p className="lead" style={{ marginTop: 12 }}>Gracias, {v.nombre.split(" ")[0]}. Te escribimos a {v.correo} con la fecha de tu taller de prueba en {f?.nombre}.</p>
      </div>
    );
  const label = (t: string, id: string, e?: string, children?: React.ReactNode) => (
    <div>
      <label htmlFor={id} className="mo" style={{ display: "block", marginBottom: 8, color: "var(--sub-d)" }}>{t}</label>
      {children}
      {e && <p id={`${id}-e`} style={{ color: "#ff8fd3", fontSize: 14, marginTop: 6 }}>{e}</p>}
    </div>
  );
  return (
    <form onSubmit={submit} noValidate style={{ marginTop: 32, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, maxWidth: 960 }}>
      {label("Nombre completo", "nombre", err.nombre, <input id="nombre" style={field} value={v.nombre} onChange={set("nombre")} onBlur={(e) => check("nombre", e.target.value)} aria-invalid={!!err.nombre} aria-describedby={err.nombre ? "nombre-e" : undefined} autoComplete="name" />)}
      {label("Correo", "correo", err.correo, <input id="correo" type="email" style={field} value={v.correo} onChange={set("correo")} onBlur={(e) => check("correo", e.target.value)} aria-invalid={!!err.correo} aria-describedby={err.correo ? "correo-e" : undefined} autoComplete="email" />)}
      {label("Teléfono (opcional)", "telefono", undefined, <input id="telefono" type="tel" style={field} value={v.telefono} onChange={set("telefono")} placeholder="0412 000 0000" autoComplete="tel" />)}
      {label("Facultad", "facultad", err.facultad, (
        <select id="facultad" style={field} value={v.facultad} onChange={set("facultad")} onBlur={(e) => check("facultad", e.target.value)} aria-invalid={!!err.facultad}>
          <option value="">Elige una facultad</option>
          {FACULTADES.map((x) => <option key={x.id} value={x.id} style={{ color: "#000" }}>{x.n} · {x.nombre}</option>)}
        </select>
      ))}
      {label("Carrera", "carrera", err.carrera, (
        <select id="carrera" style={field} value={v.carrera} onChange={set("carrera")} onBlur={(e) => check("carrera", e.target.value)} disabled={!f} aria-invalid={!!err.carrera}>
          <option value="">{f ? "Elige una carrera" : "Primero elige la facultad"}</option>
          {f?.carreras.map((c) => <option key={c.slug} value={c.slug} style={{ color: "#000" }}>{c.nombre}</option>)}
        </select>
      ))}
      {label("Enlace a tu carpeta (opcional)", "carpeta", undefined, <input id="carpeta" type="url" style={field} value={v.carpeta} onChange={set("carpeta")} placeholder="https://" />)}
      <div style={{ gridColumn: "1 / -1" }}>
        <button type="submit" className="btn" style={{ background: f?.color ?? "#fff", color: "var(--ink)" }}>Enviar postulación →</button>
        <p className="mo mut" style={{ marginTop: 12, fontSize: 11 }}>Prototipo de tesis: la postulación se guarda solo en este navegador</p>
      </div>
    </form>
  );
}
