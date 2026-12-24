import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import Filtro from "./Filtro";
import Link from "next/link";
import { OBRAS } from "@/lib/data";
export const metadata = { title: "Obra · Tiraje" };
export default function ObraIndex() {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="wrap" style={{ paddingTop: 40, paddingBottom: 56 }}>
          <p className="mo mut">Obra</p>
          <h1 className="sa" style={{ fontSize: "clamp(min(10.2vw, 48px), 6vw, 88px)", marginTop: 12 }}>Tiraje y&nbsp;archivo</h1>
          <p className="lead" style={{ maxWidth: 560, marginTop: 16 }}>Todos los proyectos de grado, cada uno con su bitácora: la matriz, las pruebas fechadas y la pieza final. La obra se muestra entera, sin recortes. Filtra y comparte la dirección: los filtros viajan con ella.</p>
          <Link href="/obra/signo-2027" className="btn btn-ink" style={{ marginTop: 24, display: "inline-flex", gap: 24 }}><span>UM 2027: las 91 obras en el signo</span><span>→</span></Link>
          <Momento id="obra-indice"><Filtro obras={OBRAS} /></Momento>
        </section>
        <Siguiente de="obra" />
      </main>
      <Footer />
    </>
  );
}
