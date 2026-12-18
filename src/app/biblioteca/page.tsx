import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Buscador from "@/components/Buscador";
import Link from "next/link";
import Siguiente from "@/components/Siguiente";
export const metadata = { title: "Biblioteca" };
const PASOS = [
  ["01", "Busca", "Por palabra clave, autor, tema, número Dewey o signatura, desde la web, la app o los terminales de la sala."],
  ["02", "Mira dónde está", "Si está prestado, cuándo vuelve. Si está en el estante, el módulo, la cara, el vano y la balda, con el camino desde la puerta."],
  ["03", "Enciende el estante", "Cada balda lleva una barra de luz dividida en ocho tramos. El tramo de tu libro se enciende en el color de su facultad."],
];
export default function Biblioteca() {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="wrap" style={{ paddingTop: 40, paddingBottom: 40 }}>
          <p className="mo mut">Biblioteca · planta baja · PB-01</p>
          <h1 className="sa" style={{ fontSize: "clamp(44px, 6vw, 88px)", marginTop: 12, maxWidth: 1100 }}>Busca un libro y el estante te lo señala</h1>
          <div style={{ marginTop: 32, minHeight: "46vh", background: "url(/img/tomas/G-bib-localizador.jpg) center/cover" }} role="img" aria-label="Tramo de luz rosa encendido bajo una balda de la sección Pigmento" />
        </section>
        <section className="wrap" style={{ paddingBottom: 48 }}>
          <div className="grid3">
            {PASOS.map(([n, t, d]) => (
              <div key={n} style={{ borderTop: "1px solid var(--ink)", paddingTop: 14 }}>
                <p className="mo mut">{n}</p><p className="sc" style={{ fontSize: 30, marginTop: 8 }}>{t}</p><p className="lead" style={{ marginTop: 8 }}>{d}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="wrap" style={{ paddingBottom: 72 }} id="catalogo">
          <h2 className="sa" style={{ fontSize: "clamp(36px, 4vw, 56px)", marginBottom: 20 }}>Catálogo</h2>
          <Buscador />
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 16, marginTop: 28 }}>
            <p className="mo mut" style={{ fontSize: 11 }}>Catálogo de prueba para la tesis: títulos reales, ejemplares y préstamos simulados.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}><Link href="/biblioteca/mi-biblioteca" className="btn btn-ink"><span>Mi biblioteca: préstamos, reservas y listas</span><span>→</span></Link><Link href="/biblioteca/mostrador" className="btn btn-line"><span>Mostrador: préstamos y arco</span><span>→</span></Link></div>
          </div>
        </section>
        <Siguiente de="biblioteca" />
      </main>
      <Footer />
    </>
  );
}
