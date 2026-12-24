import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cabecera from "@/components/Cabecera";
import Compartir from "@/components/Compartir";
import Siguiente from "@/components/Siguiente";
import { FACULTADES } from "@/lib/data";
import { BECAS, COSTOS } from "@/lib/contenido";
import { Simulador, Pago } from "./Herramientas";
export const metadata = { title: "Costos y becas", description: "Cuánto cuesta estudiar en Universidad Matriz, las becas por mérito y por necesidad, y cómo pagar la inscripción." };

// Costos y becas (S10): página propia que el aspirante comparte con su familia (hallazgo 3).
export default function Costos() {
  return (
    <>
      <Nav />
      <main id="main">
        <Cabecera migas="Admisión 2028 / Costos y becas" titulo="Cuánto cuesta y cómo pagarlo" lead="Todo lo que una familia necesita para decidir, en una página que se puede compartir.">
          <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}><Compartir titulo="Costos y becas · Universidad Matriz" texto="Compartir con mi familia" /></div>
        </Cabecera>
        <figure className="wrap" style={{ paddingBottom: 40 }}><div style={{ aspectRatio: "21/8", background: "url(/img/tomas/T48.jpg) center/cover" }} role="img" aria-label="Tienda UM, donde se compran los kits" /></figure>

        <section className="wrap cols2" style={{ paddingBottom: 56 }}>
          <div>
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Matrícula por carrera</h2>
            {FACULTADES.map((f) => (
              <div key={f.id} style={{ borderTop: "1px solid var(--ink)", padding: "14px 0" }}>
                <p style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
                  <span className="sc" style={{ fontSize: 26, display: "flex", gap: 10, alignItems: "center" }}><span className="sq" style={{ background: f.color }} />{f.nombre}</span>
                  <span className="mo">{COSTOS.semestre[f.id]} {COSTOS.moneda} / semestre</span>
                </p>
                <p className="mo mut" style={{ fontSize: 11, marginTop: 6 }}>{f.carreras.map((c) => c.nombre).join(" · ")}</p>
              </div>
            ))}
            <div className="mo" style={{ borderTop: "1px solid var(--ink)", padding: "14px 0", display: "flex", justifyContent: "space-between" }}><span>Inscripción, una vez al año</span><span>{COSTOS.inscripcion} {COSTOS.moneda}</span></div>
            <div className="mo" style={{ borderTop: "1px solid var(--ink)", padding: "14px 0", display: "flex", justifyContent: "space-between" }}><span>Cuotas</span><span>Hasta {COSTOS.cuotas} por semestre, sin recargo</span></div>
            <p className="mo mut" style={{ fontSize: 10.5, borderTop: "1px solid var(--ink)", paddingTop: 10 }}>{COSTOS.nota}</p>
          </div>
          <div>
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Becas</h2>
            {BECAS.map((b) => (
              <div key={b.nombre} style={{ borderTop: "1px solid var(--ink)", padding: "14px 0", display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
                <span className="sc" style={{ fontSize: 26 }}>{b.nombre}</span>
                <span className="mo">{b.cubre === 1 ? "Completa" : "Media"}</span>
                <span className="mo mut" style={{ fontSize: 11 }}>Por {b.tipo} · {b.requisito}</span>
              </div>
            ))}
            <div style={{ borderTop: "1px solid var(--ink)" }} />
          </div>
        </section>

        <section className="dark wrap" id="simulador" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <h2 className="sa" style={{ fontSize: "clamp(36px, 10vw, 56px)" }}>Simula tu beca</h2>
          <p className="lead" style={{ maxWidth: 560, marginTop: 14 }}>Elige la facultad y la beca a la que aplicarías. El resultado es una referencia; la beca se confirma después del taller de prueba.</p>
          <Simulador />
        </section>

        <section className="wrap" id="pago" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <h2 className="sa" style={{ fontSize: "clamp(36px, 10vw, 56px)" }}>Pagar la&nbsp;inscripción</h2>
          <p className="lead" style={{ maxWidth: 560, marginTop: 14 }}>Con pago móvil o transferencia, cuando tengas tu resultado de admisión. Necesitas el folio de tu postulación.</p>
          <Pago />
        </section>
        <Siguiente de="costos" />
      </main>
      <Footer />
    </>
  );
}
