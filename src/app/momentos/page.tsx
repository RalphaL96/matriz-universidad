import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { MOMENTOS, TIPOS, type TipoMomento } from "@/lib/momentos";
export const metadata = { title: "Momentos de diseño", robots: { index: false } };

// Mapa interno de los puntos de anclaje para los momentos de diseño (no aparece en el menú).
export default function Momentos() {
  const lista = Object.entries(MOMENTOS);
  return (
    <>
      <Nav />
      <main id="main" className="wrap" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <p className="mo mut">Plantilla · uso interno</p>
        <h1 className="sa" style={{ fontSize: "clamp(48px, 6vw, 88px)", marginTop: 12 }}>Momentos de diseño</h1>
        <p className="lead" style={{ maxWidth: 680, marginTop: 16 }}>{lista.length} puntos de anclaje listos para escenas, profundidad, 3D y transiciones. Abre cualquier página con ?momentos=1 para verlos marcados en rosa; ?momentos=0 los oculta.</p>
        <dl className="mo" style={{ marginTop: 32, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          {(Object.keys(TIPOS) as TipoMomento[]).map((t) => <div key={t} style={{ borderTop: "2px solid var(--ink)", paddingTop: 10 }}><dt>{t}</dt><dd className="mut" style={{ textTransform: "none", letterSpacing: 0, fontFamily: "Geist", fontSize: 14, marginTop: 6 }}>{TIPOS[t]}</dd></div>)}
        </dl>
        <div style={{ marginTop: 48 }}>
          {lista.map(([id, m]) => {
            const href = m.pagina.includes("[") ? null : `${m.pagina}?momentos=1`;
            return (
              <div key={id} style={{ display: "grid", gridTemplateColumns: "minmax(180px, 1fr) 110px minmax(160px, 1fr) 2fr", gap: 16, borderTop: "1px solid var(--ink)", padding: "14px 0", alignItems: "baseline" }}>
                <span className="mo">{id}</span>
                <span className="mo" style={{ color: "var(--pig)" }}>{m.tipo}</span>
                {href ? <Link className="mo mut" href={href} style={{ textDecoration: "underline" }}>{m.pagina}</Link> : <span className="mo mut">{m.pagina}</span>}
                <span style={{ fontSize: 15, color: "var(--body)" }}>{m.idea}</span>
              </div>
            );
          })}
          <div style={{ borderTop: "1px solid var(--ink)" }} />
        </div>
      </main>
      <Footer />
    </>
  );
}
