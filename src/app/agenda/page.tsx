import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { EVENTOS, fac } from "@/lib/data";
export const metadata = { title: "Agenda" };
export default function Agenda() {
  return (
    <>
      <Nav />
      <main id="main" className="wrap" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <p className="mo mut">Agenda</p>
        <h1 className="sa" style={{ fontSize: "clamp(48px, 6vw, 88px)", marginTop: 12, marginBottom: 40 }}>Enero y febrero en MATRIZ</h1>
        {EVENTOS.map((e) => {
          const f = fac(e.fac)!;
          return (
            <article key={e.titulo} style={{ display: "grid", gridTemplateColumns: "120px minmax(140px, 200px) 1fr minmax(120px, 220px)", gap: 16, alignItems: "center", borderTop: "1px solid var(--ink)", minHeight: 104 }}>
              <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}><span className="sa" style={{ fontSize: 52 }}>{e.dia}</span><span className="mo">{e.mes}</span></span>
              <span className="mo mut" style={{ display: "flex", gap: 8, alignItems: "center" }}><span className="sq" style={{ background: f.color }} />{e.tipo}</span>
              <h2 className="sc" style={{ fontSize: 32 }}>{e.titulo}</h2>
              <span className="mo">{e.hora} · {e.lugar}</span>
            </article>
          );
        })}
        <div style={{ borderTop: "1px solid var(--ink)" }} />
      </main>
      <Footer />
    </>
  );
}
