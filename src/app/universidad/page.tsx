import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Link from "next/link";
import UM from "@/components/UM";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import Ubicador from "@/components/Ubicador";
export const metadata = { title: "Universidad" };
export default function Universidad() {
  return (
    <>
      <Nav dark />
      <main id="main">
        <section className="dark wrap" style={{ paddingTop: 48, paddingBottom: 72 }}>
          <Momento id="universidad-manifiesto">
          <p className="mo mut">Manifiesto</p>
          <h1 className="sa" style={{ fontSize: "clamp(min(10.2vw, 48px), 6vw, 92px)", marginTop: 12, maxWidth: 1100 }}>La marca es el molde. Cada facultad es una técnica.</h1>
          <p className="lead" style={{ maxWidth: 640, marginTop: 24 }}>MATRIZ se presenta como un taller. No enseña disciplinas sueltas, enseña medios: imprimir, moldear, proyectar, sonar y programar. Todo lo que se hace aquí pasa por el mismo método.</p>
          </Momento>
        </section>
        <section className="wrap" id="metodo" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <h2 className="sc" style={{ fontSize: 36, marginBottom: 20 }}>Método</h2>
          <div className="grid3">
            {[["Matriz", "La idea y su molde. El dibujo, el archivo o la regla de partida."], ["Prueba", "Cada intento se fecha y se critica. La prueba es la forma de aprender."], ["Tiraje", "La pieza final, repetible y pública. El cierre de un ciclo."]].map(([t, d]) => (
              <div key={t} style={{ borderTop: "2px solid var(--ink)", paddingTop: 16 }}><p className="sa" style={{ fontSize: 48 }}>{t}</p><p className="lead" style={{ marginTop: 12 }}>{d}</p></div>
            ))}
          </div>
        </section>
        <section className="wrap" id="ubica" style={{ paddingBottom: 64 }}>
          <Momento id="universidad-ubicador">
            <p className="mo mut">Los tótems, en la web</p>
            <h2 className="sa" style={{ fontSize: "clamp(40px, 5vw, 72px)", marginTop: 10 }}>Ubica tu clase</h2>
            <p className="lead" style={{ maxWidth: 620, marginTop: 14, marginBottom: 28 }}>El mismo mapa de los tótems y de la app. Escribe tu carnet, tu clase o el código de la sala y te mostramos el camino desde donde estés, nivel por nivel.</p>
            <Ubicador />
          </Momento>
        </section>
        <section className="wrap" id="autoridades" style={{ paddingBottom: 56 }}>
          <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Autoridades</h2>
          <p className="lead">Rectorado, cinco decanatos (uno por facultad) y la secretaría académica. Nombres por definir en esta etapa del proyecto.</p>
          <h2 className="sc" style={{ fontSize: 36, margin: "36px 0 16px" }}>Acreditación</h2>
          <p className="lead">Universidad privada de artes aplicadas, con licenciaturas de 8 semestres. Registro y aval por definir en esta etapa del proyecto.</p>
        </section>
        <section className="wrap" id="contacto" style={{ paddingBottom: 72, display: "flex", flexWrap: "wrap", gap: 48, justifyContent: "space-between", alignItems: "end" }}>
          <div>
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Contacto</h2>
            <p className="mo">info@matriz.edu.ve · Caracas, Venezuela</p>
            <p className="mo" style={{ marginTop: 12 }}>¿Eres periodista? <Link href="/prensa" style={{ textDecoration: "underline" }}>Sala de prensa</Link></p>
          </div>
          <UM width={240} />
        </section>
        <Siguiente de="universidad" />
      </main>
      <Footer />
    </>
  );
}
