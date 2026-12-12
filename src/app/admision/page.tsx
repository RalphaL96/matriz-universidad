import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Postular from "./Postular";
export const metadata = { title: "Admisión 2028" };
const PASOS = [["01", "Postula en línea", "Hasta el 30 de abril. Eliges facultad y carrera."], ["02", "Trae tu carpeta", "Diez piezas tuyas, en papel o en pantalla. No importa la técnica."], ["03", "Taller de prueba", "Un día en el piso de tu facultad, con una consigna y un docente."], ["04", "Resultado", "Por correo y en la app, dos semanas después del taller."]];
export default function Admision() {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="wrap" style={{ paddingTop: 40, paddingBottom: 56 }}>
          <p className="mo mut">Admisión 2028</p>
          <h1 className="sa" style={{ fontSize: "clamp(48px, 6vw, 88px)", marginTop: 12, maxWidth: 1100 }}>Postulaciones abiertas hasta el 30 de abril</h1>
          <ol style={{ listStyle: "none", marginTop: 48, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 24 }}>
            {PASOS.map(([n, t, d]) => (
              <li key={n} style={{ borderTop: "2px solid var(--ink)", paddingTop: 14 }}><p className="mo mut">{n}</p><p className="sc" style={{ fontSize: 30, marginTop: 8 }}>{t}</p><p style={{ fontSize: 15, color: "var(--body)", marginTop: 8, lineHeight: 1.5 }}>{d}</p></li>
            ))}
          </ol>
        </section>
        <section className="wrap" id="costos" style={{ paddingBottom: 56, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 48 }}>
          <div>
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Requisitos</h2>
            {["Título de bachiller o constancia de último año", "Cédula de identidad", "Carpeta de diez piezas", "Foto tipo carnet"].map((r) => <p key={r} style={{ borderTop: "1px solid var(--ink)", padding: "13px 0", fontSize: 16 }}>{r}</p>)}
          </div>
          <div>
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Costos y becas</h2>
            <p className="lead">La matrícula se paga por semestre y se puede pagar con pago móvil desde la app. MATRIZ ofrece becas completas y medias según carpeta y situación económica.</p>
            <p className="mo mut" style={{ marginTop: 16 }}>Montos por definir en esta etapa del proyecto</p>
          </div>
        </section>
        <section className="dark wrap" id="postular" style={{ paddingTop: 56, paddingBottom: 72 }}>
          <h2 className="sa" style={{ fontSize: 56 }}>Postular</h2>
          <Postular />
        </section>
      </main>
      <Footer />
    </>
  );
}
