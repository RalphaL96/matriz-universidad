import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Quiz from "./Quiz";
export const metadata = { title: "Elige tu matriz", description: "Diez preguntas para encontrar tu facultad y tu carrera en Universidad Matriz." };

// Elige tu matriz (S03): para el aspirante que no sabe por dónde empezar.
export default function Elige() {
  return (
    <>
      <Nav dark />
      <main id="main" className="dark wrap" style={{ paddingTop: 40, paddingBottom: 80, minHeight: "80vh" }}>
        <p className="mo mut">Elige tu matriz · diez preguntas · tres minutos</p>
        <Quiz />
      </main>
      <Footer />
    </>
  );
}
