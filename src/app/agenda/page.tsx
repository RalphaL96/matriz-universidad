import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cabecera from "@/components/Cabecera";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import Calendario from "./Calendario";
import { EVENTOS } from "@/lib/data";
export const metadata = { title: "Agenda" };

// Agenda (S12): calendario por sala y por tipo; cada evento tiene su ficha con reserva.
export default function Agenda() {
  return (
    <>
      <Nav />
      <main id="main">
        <Cabecera migas="Agenda" titulo="Enero y febrero en MATRIZ" lead="Mapping, exposiciones, conferencias y talleres abiertos. Cada evento se reserva en su ficha y la entrada llega con QR." />
        <figure className="wrap" style={{ paddingBottom: 40 }}><div style={{ aspectRatio: "21/8", background: "url(/img/tomas/T45.jpg) center/cover" }} role="img" aria-label="Sala de exposiciones en planta baja" /></figure>
        <section className="wrap" style={{ paddingBottom: 48 }}>
          <Momento id="agenda-calendario"><Calendario eventos={EVENTOS} /></Momento>
        </section>
        <Siguiente de="agenda" />
      </main>
      <Footer />
    </>
  );
}
