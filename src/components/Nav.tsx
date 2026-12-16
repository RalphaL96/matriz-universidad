"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import UM from "./UM";
import { MENU, PUERTAS } from "@/lib/sitio";

// Barra global (S01): menú en el orden del recorrido, «Información para» con una puerta real
// por perfil, Entrar con el rol de cada cuenta y Postular siempre a la vista.
export default function Nav({ dark = false }: { dark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [para, setPara] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const c = dark ? "#fff" : "var(--ink)";
  useEffect(() => {
    if (!para) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setPara(false); };
    const out = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setPara(false); };
    document.addEventListener("keydown", key); document.addEventListener("mousedown", out);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("mousedown", out); };
  }, [para]);
  return (
    <header className={dark ? "dark" : ""} style={{ position: "relative", zIndex: 20, background: dark ? "var(--ink)" : "var(--paper)" }}>
      <a href="#main" className="skip">Saltar al contenido</a>
      <div className="wrap" style={{ display: "flex", alignItems: "center", gap: "clamp(12px, 2.4vw, 32px)", height: 96, borderBottom: `1px solid ${dark ? "rgba(255,255,255,.35)" : "var(--ink)"}`, marginInline: "var(--pad)", paddingInline: 0 }}>
        <Link href="/" aria-label="Inicio"><UM color={c} width={96} /></Link>
        <nav className="mo hide-m" style={{ display: "flex", gap: "clamp(14px, 1.8vw, 28px)", fontSize: 13, marginLeft: 8, whiteSpace: "nowrap" }} aria-label="Principal">
          {MENU.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}
        </nav>
        <div style={{ flex: 1 }} />
        <div ref={ref} className="hide-m hide-l" style={{ position: "relative", whiteSpace: "nowrap" }}>
          <button className="mo mut" style={{ fontSize: 13 }} aria-expanded={para} aria-controls="puertas" onClick={() => setPara(!para)}>Información para ▾</button>
          {para && (
            <ul id="puertas" style={{ position: "absolute", right: 0, top: 32, listStyle: "none", background: dark ? "#1c1c22" : "#fff", border: `1px solid ${c}`, minWidth: 220 }}>
              {PUERTAS.map(([t, h]) => <li key={t}><Link className="mo" style={{ display: "block", padding: "12px 14px", fontSize: 12 }} href={h} onClick={() => setPara(false)}>{t}</Link></li>)}
            </ul>
          )}
        </div>
        <Link className="mo hide-m" style={{ fontSize: 13, whiteSpace: "nowrap" }} href="/entrar">Entrar</Link>
        <Link className={`btn ${dark ? "btn-paper" : "btn-ink"}`} href="/admision/postular" style={{ whiteSpace: "nowrap" }}>Postular<span className="hide-s"> · 2028</span></Link>
        <button className="mo" style={{ display: "none" }} id="menu-m" aria-expanded={open} onClick={() => setOpen(!open)}>Menú</button>
      </div>
      <style>{`@media (max-width:900px){#menu-m{display:block!important}} @media (max-width:1240px){.hide-l{display:none!important}}`}</style>
      {open && (
        <nav className="wrap mo" aria-label="Móvil" style={{ display: "grid", gap: 4, padding: "16px var(--pad) 24px", fontSize: 15 }}>
          {MENU.map(([t, h]) => <Link key={h} href={h} style={{ padding: "10px 0", borderBottom: "1px solid currentColor" }} onClick={() => setOpen(false)}>{t}</Link>)}
          <p className="mut" style={{ fontSize: 11, marginTop: 16 }}>Información para</p>
          {PUERTAS.map(([t, h]) => <Link key={t} href={h} style={{ padding: "8px 0" }} onClick={() => setOpen(false)}>{t}</Link>)}
          <Link href="/entrar" style={{ padding: "10px 0", marginTop: 8, borderTop: "1px solid currentColor" }}>Entrar a la app</Link>
        </nav>
      )}
    </header>
  );
}
