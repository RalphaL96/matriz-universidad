import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cabecera from "@/components/Cabecera";
import ObraCard from "@/components/ObraCard";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import Tecnica from "@/components/Tecnica";
import Solicitud from "./Solicitud";
import { OBRAS } from "@/lib/data";
import { CAMINOS_ALIADO } from "@/lib/contenido";
export const metadata = { title: "Aliados", description: "Talento, convenios y talleres de Universidad Matriz para empresas e instituciones." };

const TRAMA = { talento: ["PIG", "#F644B9"], convenio: ["MAT", "#F45340"], taller: ["COD", "#49DE78"] } as const;

// Aliados (S17): lo que una empresa viene a buscar, en tres caminos y un formulario a vinculación.
export default function Aliados() {
  const disponibles = OBRAS.filter((o) => o.disponible).slice(0, 3);
  return (
    <>
      <Nav />
      <main id="main">
        <Cabecera migas="Información para / Aliados" titulo="Talento, convenios y talleres" lead="Empresas, estudios e instituciones trabajan con MATRIZ por uno de tres caminos. Todos pasan por vinculación, que responde en cinco días hábiles." />
        <figure className="wrap" style={{ paddingBottom: 40 }}><div style={{ aspectRatio: "21/8", background: "url(/img/tomas/T44.jpg) center/cover" }} role="img" aria-label="Sala de conferencias donde se reciben los aliados" /></figure>
        <section className="wrap" style={{ paddingBottom: 56 }}>
          <Momento id="aliados-caminos" className="grid3">
            {CAMINOS_ALIADO.map((c) => (
              <div key={c.id} style={{ borderTop: "2px solid var(--ink)", paddingTop: 16 }}>
                <div className="dark" style={{ padding: 12 }}><Tecnica tec={TRAMA[c.id][0]} color={TRAMA[c.id][1]} cols={9} rows={3} seed={c.id.length} style={{ width: "100%", aspectRatio: "3/1" }} /></div>
                <h2 className="sa" style={{ fontSize: "clamp(28px, 8vw, 40px)", marginTop: 16 }}>{c.t.replace(/ (\S+)$/, "\u00a0$1")}</h2>
                <p className="lead" style={{ marginTop: 10 }}>{c.d}</p>
                <Link href={c.id === "talento" ? "/obra?disponible=1" : `/aliados?camino=${c.id}#solicitud`} className="btn btn-line" style={{ marginTop: 18 }}>{c.id === "talento" ? "Ver obra disponible" : "Escribir a vinculación"} →</Link>
              </div>
            ))}
          </Momento>
        </section>
        <section className="wrap" style={{ paddingBottom: 56 }}>
          <p className="mo mut">Autores disponibles para encargos</p>
          <div className="grid3" style={{ rowGap: 48, marginTop: 24 }}>{disponibles.map((o) => <ObraCard key={o.slug} o={o} />)}</div>
        </section>
        <section className="dark wrap" id="solicitud" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <h2 className="sa" style={{ fontSize: "clamp(36px, 10vw, 56px)" }}>Solicitud a&nbsp;vinculación</h2>
          <p className="lead" style={{ maxWidth: 600, marginTop: 12 }}>Cuéntanos qué necesitas. Si escribes por una obra, se la hacemos llegar a su autor sin mostrarte sus datos personales.</p>
          <Solicitud />
        </section>
        <section className="wrap" style={{ paddingTop: 48, paddingBottom: 24 }}>
          <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Aliados actuales</h2>
          <div className="grid5">{[1, 2, 3, 4, 5].map((n) => <div key={n} className="mo mut" style={{ aspectRatio: "3/2", border: "1px dashed var(--mut)", display: "grid", placeItems: "center", fontSize: 11 }}>Aliado {n}</div>)}</div>
          <p className="mo mut" style={{ marginTop: 12, fontSize: 10.5 }}>Casos por definir en esta etapa del proyecto</p>
        </section>
        <Siguiente de="aliados" />
      </main>
      <Footer />
    </>
  );
}
