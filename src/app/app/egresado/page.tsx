"use client";
import Link from "next/link";
import { useState } from "react";
import Rol from "../Rol";
import { OBRA_EGRESADA, fac, nPruebas } from "@/lib/data";
import { useLocal } from "@/lib/store";
import { APP, sonar } from "@/lib/sonar";
import { ObraImg } from "@/components/ObraCard";
import { EGRESADA, ENCARGO_TIPOS, ENCARGOS } from "@/lib/portales";

type Nueva = { titulo: string; anio: string; img?: string };

// Cara de egresado · Perfil: su obra pública es su portafolio. Desde aquí decide si acepta encargos,
// qué tipo de encargos, y suma obras hechas después de graduarse.
export default function Egresado() {
  const O = OBRA_EGRESADA;
  const f = fac(O.facultad)!;
  const [disp, setDisp] = useLocal<boolean>("um-disponible", !!O.disponible);
  const [tipos, setTipos] = useLocal<string[]>("um-egr-tipos", ENCARGO_TIPOS.slice(0, 2));
  const [bio, setBio] = useLocal<string>("um-egr-bio", "Grabadora y serigrafista. Imprimo libros, mapas y carteles en Caracas.");
  const [nuevas, setNuevas] = useLocal<Nueva[]>("um-egr-obras", []);
  const [resp] = useLocal<Record<string, string>>("um-egr-encargos", {});
  const [form, setForm] = useState<Nueva | null>(null);
  const [copiado, setCopiado] = useState(false);
  const nuevos = ENCARGOS.filter((e) => !resp[e.id]).length;
  const leer = (file?: File) => { if (!file || !form) return; const r = new FileReader(); r.onload = () => setForm({ ...form, img: String(r.result) }); r.readAsDataURL(file); };
  return (
    <Rol rol={`Egresada · Promoción ${EGRESADA.promocion}`} color="var(--cod)">
      <h1 className="sa" style={{ fontSize: 40, marginTop: 8 }}>{EGRESADA.nombre}</h1>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 4 }}>{EGRESADA.carrera} · {f.nombre}</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 16 }}>
        {[["312", "visitas este mes"], ["4", "empresas te\u00a0guardaron"], [String(nuevos), "encargos nuevos"]].map(([n, t]) => (
          <div key={t} style={{ borderTop: "3px solid var(--cod)", paddingTop: 8 }}><span className="sa" style={{ fontSize: 32, display: "block" }}>{n}</span><span className="mo" style={{ fontSize: 9.5 }}>{t}</span></div>
        ))}
      </div>

      <Link href={`/obra/${O.slug}`} style={{ display: "block", marginTop: 20 }}>
        <ObraImg o={O} />
        <p className="sc" style={{ fontSize: 24, marginTop: 10 }}>{O.titulo}</p>
        <p className="mo mut" style={{ fontSize: 10.5, marginTop: 4 }}>Tiraje {O.anio} · {nPruebas(O)} pruebas · ver perfil público →</p>
      </Link>
      {nuevas.map((n, k) => (
        <div key={k} style={{ display: "grid", gridTemplateColumns: "72px 1fr", gap: 12, alignItems: "center", borderTop: "1px solid #0e0e1326", padding: "10px 0", marginTop: k ? 0 : 12 }}>
          <span style={{ aspectRatio: "1", background: n.img ? `url(${n.img}) center/contain no-repeat var(--paper-2)` : "var(--cod)", display: "block" }} />
          <span><span style={{ fontSize: 15.5, display: "block" }}>{n.titulo}</span><span className="mo mut" style={{ fontSize: 10 }}>{n.anio} · obra después del grado</span></span>
        </div>
      ))}
      {form ? (
        <div style={{ border: "1px solid var(--ink)", padding: 14, marginTop: 12 }}>
          <label className="mo mut" style={{ fontSize: 10.5 }}>Título<input value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} style={{ display: "block", width: "100%", border: 0, borderBottom: "1px solid var(--ink)", fontSize: 16, padding: "6px 0", background: "transparent", fontFamily: "inherit" }} /></label>
          <label className="mo mut" style={{ fontSize: 10.5, display: "block", marginTop: 10 }}>Año<input value={form.anio} onChange={(e) => setForm({ ...form, anio: e.target.value })} inputMode="numeric" style={{ display: "block", width: "100%", border: 0, borderBottom: "1px solid var(--ink)", fontSize: 16, padding: "6px 0", background: "transparent", fontFamily: "inherit" }} /></label>
          <label className="btn btn-line" style={{ marginTop: 12, width: "100%" }}><span>{form.img ? "Foto lista" : "Subir una foto"}</span><span>＋</span><input type="file" accept="image/*" hidden onChange={(e) => leer(e.target.files?.[0])} /></label>
          <button className="btn btn-ink" style={{ marginTop: 8, width: "100%" }} disabled={!form.titulo.trim()} onClick={() => { setNuevas([...nuevas, form]); setForm(null); sonar(APP.aviso); }}><span>Sumar a mi perfil</span><span>→</span></button>
        </div>
      ) : <button className="btn btn-line" style={{ marginTop: 12, width: "100%" }} onClick={() => setForm({ titulo: "", anio: "2027" })}><span>Sumar una obra nueva</span><span>＋</span></button>}

      <label className="mo" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--ink)", borderBottom: "1px solid var(--ink)", padding: "14px 0", marginTop: 24, fontSize: 11 }}>
        Disponible para encargos
        <input type="checkbox" checked={disp} onChange={(e) => setDisp(e.target.checked)} style={{ width: 22, height: 22, accentColor: "var(--ink)" }} />
      </label>
      {disp && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
          {ENCARGO_TIPOS.map((t) => { const on = tipos.includes(t); return <button key={t} className="mo" aria-pressed={on} onClick={() => setTipos(on ? tipos.filter((x) => x !== t) : [...tipos, t])} style={{ fontSize: 10.5, padding: "7px 10px", border: "1px solid var(--ink)", background: on ? "var(--ink)" : "transparent", color: on ? "#fff" : "var(--ink)" }}>{t}</button>; })}
        </div>
      )}
      <p style={{ fontSize: 13.5, color: "var(--body)", marginTop: 10 }}>Las empresas te encuentran en Obra y te escriben por vinculación, sin ver tu teléfono ni tu correo.</p>

      <label className="mo mut" htmlFor="bio" style={{ fontSize: 10.5, display: "block", marginTop: 20 }}>Tu presentación</label>
      <textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} style={{ width: "100%", marginTop: 6, border: "1px solid var(--ink)", padding: 10, fontSize: 15, fontFamily: "inherit", background: "transparent" }} />
      <button className="btn btn-ink" style={{ marginTop: 12, width: "100%" }} onClick={() => { navigator.clipboard?.writeText(`${location.origin}/obra/${O.slug}`); setCopiado(true); }}><span>{copiado ? "Enlace copiado" : "Copiar el enlace de mi perfil"}</span><span>↗</span></button>
      <Link href="/app/egresado/red" className="btn btn-line" style={{ width: "100%", marginTop: 20 }}><span>Red de egresados y bolsa</span><span>→</span></Link>
    </Rol>
  );
}
