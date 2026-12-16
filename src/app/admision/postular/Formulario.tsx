"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FACULTADES } from "@/lib/data";
import Campo, { campo } from "@/components/Campo";
import Momento from "@/components/Momento";

// Formulario en tres pasos (datos, carrera, representante), con borrador guardado,
// folio UM-2028 y cuenta de aspirante creada para la app (hallazgo 2, S09).
type V = { nombre: string; correo: string; telefono: string; nacimiento: string; facultad: string; carrera: string; carpeta: string; rep_nombre: string; rep_correo: string; rep_telefono: string };
const VACIO: V = { nombre: "", correo: "", telefono: "", nacimiento: "", facultad: "", carrera: "", carpeta: "", rep_nombre: "", rep_correo: "", rep_telefono: "" };
const PASOS = ["Tus datos", "Tu carrera", "Tu representante"];
const BORRADOR = "um-postulacion-borrador";
const st = campo(true);

export default function Formulario() {
  const [v, setV] = useState<V>(VACIO);
  const [paso, setPaso] = useState(0);
  const [err, setErr] = useState<Partial<Record<keyof V, string>>>({});
  const [folio, setFolio] = useState<string | null>(null);
  const [guardado, setGuardado] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let b: Partial<V> = {};
    try { b = JSON.parse(localStorage.getItem(BORRADOR) ?? "{}"); } catch {}
    setV({ ...VACIO, ...b, ...(q.get("facultad") ? { facultad: q.get("facultad")!, carrera: q.get("carrera") ?? "" } : {}) });
  }, []);
  useEffect(() => {
    if (v === VACIO) return;
    const t = setTimeout(() => { localStorage.setItem(BORRADOR, JSON.stringify(v)); setGuardado(true); }, 400);
    return () => clearTimeout(t);
  }, [v]);
  const f = FACULTADES.find((x) => x.id === v.facultad);
  const regla = (k: keyof V, x: string) => {
    if (k === "nombre" && x.trim().length < 3) return "Escribe tu nombre completo.";
    if ((k === "correo" || (k === "rep_correo" && x)) && !/^\S+@\S+\.\S+$/.test(x)) return "Revisa el correo: falta la arroba o el dominio.";
    if (k === "facultad" && !x) return "Elige una facultad.";
    if (k === "carrera" && !x) return "Elige una carrera.";
    if (k === "rep_nombre" && x.trim().length < 3) return "Escribe el nombre de tu representante.";
    return "";
  };
  const REQ: (keyof V)[][] = [["nombre", "correo"], ["facultad", "carrera"], ["rep_nombre", "rep_correo"]];
  const validar = (ks: (keyof V)[]) => {
    const es = Object.fromEntries(ks.map((k) => [k, regla(k, v[k])]).filter(([, m]) => m));
    setErr(es); return Object.keys(es).length === 0;
  };
  const set = (k: keyof V) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setV({ ...v, [k]: e.target.value, ...(k === "facultad" ? { carrera: "" } : {}) });
    if (err[k]) setErr({ ...err, [k]: undefined });
  };
  const blur = (k: keyof V) => (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { const m = regla(k, e.target.value); setErr({ ...err, [k]: m || undefined }); };
  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (paso < 2) { if (validar(REQ[paso])) setPaso(paso + 1); return; }
    if (!validar(REQ[2])) return;
    const n = `UM-2028-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const prev = JSON.parse(localStorage.getItem("um-postulaciones") ?? "[]");
    localStorage.setItem("um-postulaciones", JSON.stringify([...prev, { ...v, folio: n, fecha: new Date().toISOString(), estado: "Recibida" }]));
    localStorage.setItem("um-rol", "aspirante");
    localStorage.removeItem(BORRADOR);
    setFolio(n);
  };
  if (folio)
    return (
      <Momento id="postular-folio" role="status" style={{ maxWidth: 720, border: "1px solid rgba(255,255,255,.5)", padding: "28px 26px" }}>
        <p className="mo" style={{ color: f?.color }}>Postulación recibida</p>
        <p className="sa" style={{ fontSize: "clamp(40px, 5vw, 64px)", marginTop: 10 }}>{folio}</p>
        <p className="lead" style={{ marginTop: 16 }}>Gracias, {v.nombre.split(" ")[0]}. Te escribimos a {v.correo} con la fecha de tu entrevista y tu taller de prueba en {f?.nombre}. Tu cuenta de aspirante ya está lista.</p>
        <Link href="/app/postulacion" className="btn btn-paper" style={{ marginTop: 24 }}><span>Entrar: ver mi postulación</span><span>→</span></Link>
        <p className="mo mut" style={{ marginTop: 14, fontSize: 10.5 }}>Prototipo de tesis: se guarda solo en este navegador y el correo no se envía</p>
      </Momento>
    );
  const inp = (k: keyof V, label: string, type = "text", extra: React.InputHTMLAttributes<HTMLInputElement> = {}, opc = false) => (
    <Campo label={label + (opc ? " (opcional)" : "")} id={k} error={err[k]}>
      <input id={k} type={type} style={st} value={v[k]} onChange={set(k)} onBlur={opc && type !== "email" ? undefined : blur(k)} aria-invalid={!!err[k]} aria-describedby={err[k] ? `${k}-e` : undefined} {...extra} />
    </Campo>
  );
  return (
    <form onSubmit={enviar} noValidate style={{ maxWidth: 960 }}>
      <ol style={{ listStyle: "none", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 32 }} aria-label="Pasos">
        {PASOS.map((t, i) => (
          <li key={t} aria-current={i === paso ? "step" : undefined} style={{ borderTop: `3px solid ${i <= paso ? f?.color ?? "#fff" : "rgba(255,255,255,.25)"}`, paddingTop: 10 }}>
            <button type="button" className="mo" disabled={i > paso} onClick={() => setPaso(i)} style={{ color: i === paso ? "#fff" : "var(--mut-d)", textAlign: "left" }}>{String(i + 1).padStart(2, "0")} · {t}</button>
          </li>
        ))}
      </ol>
      <div className="field-row">
        {paso === 0 && <>
          {inp("nombre", "Nombre completo", "text", { autoComplete: "name" })}
          {inp("correo", "Correo", "email", { autoComplete: "email" })}
          {inp("telefono", "Teléfono", "tel", { autoComplete: "tel", placeholder: "0412 000 0000" }, true)}
          {inp("nacimiento", "Fecha de nacimiento", "date", {}, true)}
        </>}
        {paso === 1 && <>
          <Campo label="Facultad" id="facultad" error={err.facultad}>
            <select id="facultad" style={st} value={v.facultad} onChange={set("facultad")} onBlur={blur("facultad")} aria-invalid={!!err.facultad}>
              <option value="">Elige una facultad</option>
              {FACULTADES.map((x) => <option key={x.id} value={x.id} style={{ color: "#000" }}>{x.n} · {x.nombre}</option>)}
            </select>
          </Campo>
          <Campo label="Carrera" id="carrera" error={err.carrera}>
            <select id="carrera" style={st} value={v.carrera} onChange={set("carrera")} onBlur={blur("carrera")} disabled={!f} aria-invalid={!!err.carrera}>
              <option value="">{f ? "Elige una carrera" : "Primero elige la facultad"}</option>
              {f?.carreras.map((c) => <option key={c.slug} value={c.slug} style={{ color: "#000" }}>{c.nombre}</option>)}
            </select>
          </Campo>
          {inp("carpeta", "Enlace a tu carpeta", "url", { placeholder: "https://" }, true)}
          <p className="mo mut" style={{ alignSelf: "end", fontSize: 11 }}>¿Aún no decides? <Link href="/elige" style={{ textDecoration: "underline" }}>Elige tu matriz</Link></p>
        </>}
        {paso === 2 && <>
          {inp("rep_nombre", "Nombre del representante", "text")}
          {inp("rep_correo", "Correo del representante", "email")}
          {inp("rep_telefono", "Teléfono del representante", "tel", {}, true)}
          <p className="mo mut" style={{ alignSelf: "end", fontSize: 11 }}>Le enviamos a tu representante el enlace a Costos y becas.</p>
        </>}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginTop: 28 }}>
        {paso > 0 && <button type="button" className="btn btn-line" onClick={() => setPaso(paso - 1)}>← Atrás</button>}
        <button type="submit" className="btn" style={{ background: f?.color ?? "#fff", color: "var(--ink)" }}><span>{paso < 2 ? "Seguir" : "Enviar postulación"}</span><span>→</span></button>
        <span className="mo mut" style={{ fontSize: 11 }} aria-live="polite">{guardado ? "Borrador guardado en este navegador" : ""}</span>
      </div>
    </form>
  );
}
