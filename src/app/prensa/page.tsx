import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cabecera from "@/components/Cabecera";
import Formulario from "@/components/Formulario";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import UM from "@/components/UM";
import { DATOS_CLAVE, NOTAS_PRENSA, VOCEROS } from "@/lib/contenido";
export const metadata = { title: "Sala de prensa", description: "Kit de prensa, datos clave, notas y voceros de Universidad Matriz." };

const FOTOS = [["llegada_aire", "El edificio en su manzana"], ["llegada", "Llegada al edificio"], ["pozo", "Pozo de luz del Ágora"], ["biblioteca_grada", "Biblioteca"], ["metro_anden", "Andén del metro"], ["taller_pigmento", "Taller de Pigmento"], ["taller_luz", "Taller de Luz"], ["techo_aire", "Jardines del techo"], ["noche", "De noche"]];

// Sala de prensa (S18): lo que necesitan periodistas e investigadores, sin escribir un correo.
export default function Prensa() {
  return (
    <>
      <Nav dark />
      <main id="main">
        <Cabecera dark migas="Información para / Prensa" titulo="Sala de prensa" lead="Logo, fotos, datos y voceros de Universidad Matriz. Úsalos libremente para hablar de la universidad; cita como «Universidad Matriz, Caracas»." />
        <section className="dark wrap" style={{ paddingBottom: 56 }}>
          <dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
            {DATOS_CLAVE.map(([n, t]) => <div key={t} style={{ borderTop: "2px solid #fff", paddingTop: 12 }}><dt className="sa" style={{ fontSize: 72 }}>{n}</dt><dd className="mo mut" style={{ marginTop: 6 }}>{t}</dd></div>)}
          </dl>
        </section>
        <section className="wrap" id="kit" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <h2 className="sa" style={{ fontSize: 56 }}>Kit de prensa</h2>
          <Momento id="prensa-kit" style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24 }}>
            <a href="/prensa/logo-um.svg" download="universidad-matriz-logo.svg" style={{ display: "block" }}>
              <div style={{ background: "#fff", aspectRatio: "16/10", display: "grid", placeItems: "center" }}><UM width="56%" /></div>
              <p className="mo" style={{ marginTop: 10 }}>Logo UM · SVG ↓</p>
            </a>
            {FOTOS.map(([f, t]) => (
              <a key={f} href={`/img/espacios/${f}.jpg`} download style={{ display: "block" }}>
                <div style={{ aspectRatio: "16/10", background: `url(/img/espacios/${f}.jpg) center/cover` }} role="img" aria-label={t} />
                <p className="mo" style={{ marginTop: 10 }}>{t} · JPG ↓</p>
              </a>
            ))}
          </Momento>
          <p className="mo mut" style={{ marginTop: 16, fontSize: 10.5 }}>Respeta el área de reserva del logo y no lo recortes</p>
        </section>
        <section className="wrap cols2" style={{ paddingBottom: 56 }}>
          <div>
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Notas de prensa</h2>
            {NOTAS_PRENSA.map(([d, t]) => <p key={t} style={{ display: "grid", gridTemplateColumns: "90px 1fr", gap: 12, borderTop: "1px solid var(--ink)", padding: "13px 0" }}><span className="mo mut">{d}</span><span style={{ fontSize: 16 }}>{t}</span></p>)}
          </div>
          <div>
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Voceros</h2>
            {VOCEROS.map(([v, t]) => <p key={v} style={{ display: "flex", justifyContent: "space-between", gap: 12, borderTop: "1px solid var(--ink)", padding: "13px 0" }}><span style={{ fontSize: 16 }}>{v}</span><span className="mo mut">{t}</span></p>)}
          </div>
        </section>
        <section className="dark wrap" id="entrevista" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <h2 className="sa" style={{ fontSize: 56 }}>Pedir entrevista</h2>
          <Formulario dark clave="um-prensa" prefijo="PRE" titulo="Solicitud de entrevista recibida" gracias="Comunicaciones te propone fecha y vocero en dos días hábiles." enviar="Pedir entrevista" campos={[
            { id: "nombre", label: "Nombre", requerido: true }, { id: "medio", label: "Medio o institución", requerido: true }, { id: "correo", label: "Correo", tipo: "email", requerido: true },
            { id: "vocero", label: "Vocero", tipo: "select", opciones: VOCEROS.map(([v]) => v), requerido: true }, { id: "tema", label: "Tema y fecha de cierre", tipo: "textarea", requerido: true },
          ]} />
        </section>
        <Siguiente de="prensa" />
      </main>
      <Footer />
    </>
  );
}
