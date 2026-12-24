import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cabecera from "@/components/Cabecera";
import CostosResumen from "@/components/CostosResumen";
import Llegar from "@/components/Llegar";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import { HORARIOS, SEGURIDAD, TESTIMONIOS } from "@/lib/contenido";
import { nv } from "@/lib/texto";
export const metadata = { title: "Familias", description: "Lo que una familia necesita para confiar en Universidad Matriz: costos, seguridad, cómo llegar y quién dirige." };

// Familias (S14): la puerta de quien firma y paga. Baja su recorrido de cinco pasos a dos.
export default function Familias() {
  return (
    <>
      <Nav />
      <main id="main">
        <Cabecera migas="Información para / Familias" titulo="Lo que una familia necesita saber" lead="Cuánto cuesta, qué tan seguro es, cómo se llega y quién dirige. Todo aquí, y al final una visita para verlo con sus propios ojos." />
        <section className="wrap" style={{ paddingBottom: 56 }}>
          <Momento id="familias-portada" style={{ minHeight: "48vh", background: "url(/img/tomas/T24.jpg) center/cover" }} role="img" aria-label="Acceso al Ágora de Universidad Matriz" />
        </section>
        <section className="wrap cols2" style={{ paddingBottom: 56 }}>
          <CostosResumen />
          <div>
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Seguridad y horarios</h2>
            {SEGURIDAD.map((x) => <p key={x} style={{ borderTop: "1px solid var(--ink)", padding: "12px 0", fontSize: 16 }}>{x}</p>)}
            {HORARIOS.slice(0, 3).map(([k, v]) => <p key={k} className="mo" style={{ display: "flex", justifyContent: "space-between", gap: 16, borderTop: "1px solid var(--ink)", padding: "12px 0" }}><span>{nv(k)}</span><span className="mut">{v}</span></p>)}
          </div>
        </section>
        <section className="dark wrap cols2" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <Llegar compacto />
          <div>
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Quién dirige</h2>
            <p className="lead">Rectorado, cinco decanatos (uno por facultad) y la secretaría académica. Universidad privada de artes aplicadas con licenciaturas de 8 semestres.</p>
            <Link href="/universidad#autoridades" className="btn btn-line" style={{ marginTop: 20 }}>Autoridades y acreditación →</Link>
          </div>
        </section>
        <section className="wrap" style={{ paddingTop: 56, paddingBottom: 32 }} aria-label="Testimonios">
          <div className="cols2">
            {TESTIMONIOS.map(([t, q]) => (
              <figure key={q} style={{ borderTop: "2px solid var(--ink)", paddingTop: 16 }}>
                <blockquote className="sc hang" style={{ fontSize: "clamp(28px, 3vw, 40px)", lineHeight: 1.05, marginLeft: "0.4em" }}><span className="q">«</span>{t}»</blockquote>
                <figcaption className="mo mut" style={{ marginTop: 14 }}>{q}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mo mut" style={{ marginTop: 16, fontSize: 10.5 }}>Testimonios de ejemplo del prototipo</p>
        </section>
        <Siguiente de="familias" />
      </main>
      <Footer />
    </>
  );
}
