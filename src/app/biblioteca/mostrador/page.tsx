import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Mostrador from "@/components/Mostrador";
export const metadata = { title: "Mostrador · Biblioteca" };
export default function MostradorPage() {
  return (
    <>
      <Nav />
      <main id="main" className="wrap" style={{ paddingTop: 40, paddingBottom: 72 }}>
        <p className="mo mut">Biblioteca · mostrador · solo personal</p>
        <h1 className="sa" style={{ fontSize: "clamp(40px, 5vw, 76px)", marginTop: 12, maxWidth: 1100 }}>Cada libro que sale tiene nombre y fecha</h1>
        <p className="lead" style={{ marginTop: 16, maxWidth: 760, marginBottom: 36 }}>
          El préstamo se hace con el carnet en el quiosco. El arco de la puerta comprueba cada etiqueta contra el registro: si el libro tiene préstamo, anota la hora en que salió; si no, suena.
        </p>
        <Mostrador />
        <p className="mo mut" style={{ fontSize: 11, marginTop: 36 }}>Demostración para la tesis: estudiantes y préstamos simulados. Los datos se guardan solo en este navegador.</p>
      </main>
      <Footer />
    </>
  );
}
