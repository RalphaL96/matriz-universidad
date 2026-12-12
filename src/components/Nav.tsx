"use client";
import Link from "next/link";
import { useState } from "react";
import UM from "./UM";

const ITEMS = [
  ["Facultades", "/facultades"], ["Admisión", "/admision"], ["Obra", "/obra"],
  ["Edificio", "/edificio"], ["Agenda", "/agenda"], ["Universidad", "/universidad"],
] as const;
const PARA = [["Aspirantes", "/admision"], ["Alumnos", "/app"], ["Docentes", "/app"], ["Familias", "/admision#costos"], ["Egresados", "/obra"], ["Aliados", "/universidad#contacto"]] as const;

export default function Nav({ dark = false }: { dark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [para, setPara] = useState(false);
  const c = dark ? "#fff" : "var(--ink)";
  return (
    <header className={dark ? "dark" : ""} style={{ position: "relative", zIndex: 20, background: dark ? "var(--ink)" : "var(--paper)" }}>
      <a href="#main" className="skip">Saltar al contenido</a>
      <div className="wrap" style={{ display: "flex", alignItems: "center", gap: 32, height: 96, borderBottom: `1px solid ${dark ? "rgba(255,255,255,.35)" : "var(--ink)"}`, marginInline: "var(--pad)", paddingInline: 0 }}>
        <Link href="/" aria-label="Inicio"><UM color={c} width={96} /></Link>
        <nav className="mo hide-m" style={{ display: "flex", gap: "clamp(14px, 1.8vw, 28px)", fontSize: 13, marginLeft: 8, whiteSpace: "nowrap" }} aria-label="Principal">
          {ITEMS.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}
        </nav>
        <div style={{ flex: 1 }} />
        <div className="hide-m hide-l" style={{ position: "relative", whiteSpace: "nowrap" }}>
          <button className="mo mut" style={{ fontSize: 13 }} aria-expanded={para} onClick={() => setPara(!para)}>Información para ▾</button>
          {para && (
            <ul style={{ position: "absolute", right: 0, top: 32, listStyle: "none", background: dark ? "#1c1c22" : "#fff", border: `1px solid ${c}`, minWidth: 200 }}>
              {PARA.map(([t, h]) => <li key={t}><Link className="mo" style={{ display: "block", padding: "12px 14px", fontSize: 12 }} href={h} onClick={() => setPara(false)}>{t}</Link></li>)}
            </ul>
          )}
        </div>
        <Link className="mo hide-m" style={{ fontSize: 13, whiteSpace: "nowrap" }} href="/app">Entrar</Link>
        <Link className={`btn ${dark ? "btn-paper" : "btn-ink"}`} href="/admision#postular" style={{ whiteSpace: "nowrap" }}>Postular · 2028</Link>
        <button className="mo" style={{ display: "none" }} id="menu-m" aria-expanded={open} onClick={() => setOpen(!open)}>Menú</button>
      </div>
      <style>{`@media (max-width:900px){#menu-m{display:block!important}} @media (max-width:1240px){.hide-l{display:none!important}}`}</style>
      {open && (
        <nav className="wrap mo" aria-label="Móvil" style={{ display: "grid", gap: 4, padding: "16px var(--pad) 24px", fontSize: 15 }}>
          {ITEMS.map(([t, h]) => <Link key={h} href={h} style={{ padding: "10px 0", borderBottom: "1px solid currentColor" }} onClick={() => setOpen(false)}>{t}</Link>)}
          <Link href="/app" style={{ padding: "10px 0" }}>Entrar a la app</Link>
        </nav>
      )}
    </header>
  );
}
