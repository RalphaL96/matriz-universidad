import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cabecera from "@/components/Cabecera";
import Formulario from "./Formulario";
export const metadata = { title: "Postular · Admisión 2028" };

// Postular (S09): ruta propia para enlazar desde campañas y carreras (hallazgo 2).
export default function Postular() {
  return (
    <>
      <Nav dark />
      <main id="main" className="dark" style={{ minHeight: "70vh" }}>
        <Cabecera dark migas="Admisión 2028 / Postular" titulo="Postular a MATRIZ" lead="Tres pasos. Al enviar recibes tu folio, la fecha de tu entrevista llega por correo y tu cuenta queda lista para seguir la postulación en la app." momento="postular-pasos" />
        <section className="wrap" style={{ paddingBottom: 80 }}><Formulario /></section>
      </main>
      <Footer />
    </>
  );
}
