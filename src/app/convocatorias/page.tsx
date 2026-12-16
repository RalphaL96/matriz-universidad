import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cabecera from "@/components/Cabecera";
import Formulario from "@/components/Formulario";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import { fac } from "@/lib/data";
import { CONVOCATORIAS } from "@/lib/contenido";
export const metadata = { title: "Convocatorias" };

// Convocatorias (S16): empleo, residencias, concursos y exposiciones en un solo tablón.
export default function Convocatorias() {
  return (
    <>
      <Nav />
      <main id="main">
        <Cabecera migas="Comunidad / Convocatorias" titulo="Convocatorias abiertas" lead="Para egresados, docentes y alumnos. Las empresas y aliados publican aquí a través de vinculación." />
        <figure className="wrap" style={{ paddingBottom: 40 }}><div style={{ aspectRatio: "21/8", background: "url(/img/tomas/T52.jpg) center/cover" }} role="img" aria-label="Pozo de luz con la gráfica de la temporada, donde se cuelga cada convocatoria" /></figure>
        <section className="wrap" style={{ paddingBottom: 56 }}>
          <Momento id="convocatorias-tablon">
            {CONVOCATORIAS.map((c) => (
              <Link key={c.slug} href={`/convocatorias/${c.slug}`} style={{ display: "grid", gridTemplateColumns: "130px 1fr minmax(160px, 220px) minmax(120px, 180px)", gap: 16, alignItems: "center", borderTop: "1px solid var(--ink)", minHeight: 96 }}>
                <span className="mo mut" style={{ display: "flex", gap: 8, alignItems: "center" }}>{c.fac !== "todas" && <span className="sq" style={{ background: fac(c.fac)!.color }} />}{c.tipo}</span>
                <span className="sc" style={{ fontSize: 30 }}>{c.titulo}</span>
                <span className="mo mut hide-m">{c.quien}</span>
                <span className="mo">Cierra {c.cierre} →</span>
              </Link>
            ))}
            <div style={{ borderTop: "1px solid var(--ink)" }} />
          </Momento>
        </section>
        <section className="dark wrap cols2" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <div id="aviso">
            <h2 className="sc" style={{ fontSize: 36 }}>Aviso por correo</h2>
            <p className="lead" style={{ marginTop: 10 }}>Te escribimos cuando abra una convocatoria de tu facultad.</p>
            <Formulario dark clave="um-avisos" prefijo="AVI" titulo="Aviso activado" gracias="Te avisaremos de cada convocatoria nueva." enviar="Activar aviso" campos={[{ id: "correo", label: "Correo", tipo: "email", requerido: true }, { id: "facultad", label: "Facultad", tipo: "select", opciones: ["Todas", "Pigmento", "Materia", "Luz", "Onda", "Código"], requerido: true }]} />
          </div>
          <div>
            <h2 className="sc" style={{ fontSize: 36 }}>Publicar una convocatoria</h2>
            <p className="lead" style={{ marginTop: 10 }}>Empresas, galerías e instituciones publican a través de vinculación. Revisamos cada llamado antes de abrirlo.</p>
            <Link href="/aliados?camino=convenio#solicitud" className="btn btn-paper" style={{ marginTop: 20 }}><span>Publicar vía vinculación</span><span>→</span></Link>
          </div>
        </section>
        <Siguiente de="convocatorias" />
      </main>
      <Footer />
    </>
  );
}
