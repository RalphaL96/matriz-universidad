import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Filtro from "./Filtro";
import { OBRAS } from "@/lib/data";
export const metadata = { title: "Obra · Tiraje 2027" };
export default function ObraIndex() {
  return (
    <>
      <Nav />
      <main id="main" className="wrap" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <p className="mo mut">Obra</p>
        <h1 className="sa" style={{ fontSize: "clamp(48px, 6vw, 88px)", marginTop: 12 }}>Tiraje 2027</h1>
        <p className="lead" style={{ maxWidth: 560, marginTop: 16 }}>Todos los proyectos de grado del año, cada uno con su bitácora: la matriz, las pruebas fechadas y la pieza final. La obra se muestra entera, sin recortes.</p>
        <Filtro obras={OBRAS} />
      </main>
      <Footer />
    </>
  );
}
