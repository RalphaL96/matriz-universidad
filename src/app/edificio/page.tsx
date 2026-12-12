import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Icon from "@/components/Icon";
import Visita from "./Visita";
import { FACULTADES } from "@/lib/data";
export const metadata = { title: "Edificio" };
const PISOS = [
  ...[...FACULTADES].reverse().map((f) => ({ p: String(f.piso), n: f.nombre, d: `${f.carreras.length} carreras · ${f.instrumentoDetalle}`, c: f.color })),
  { p: "PB", n: "Ágora", d: "Comedor, galería, recepción y plaza", c: "#9A968F" },
  { p: "−1", n: "Caja Negra y metro", d: "Auditorio, proyección y acceso directo al metro", c: "#9A968F" },
  { p: "−2", n: "Estacionamiento", d: "Carros, motos y bicicletas", c: "#9A968F" },
];
const RENDERS = [["03_plaza", "Plaza"], ["07_agora_acceso", "Ágora"], ["04_avila", "Terraza frente al Ávila"], ["21_bajada_metro", "Bajada al metro"], ["23_jardin", "Jardín perimetral"], ["02_axonometrica", "Axonometría"]];
export default function Edificio() {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="wrap" style={{ paddingTop: 40, paddingBottom: 48 }}>
          <p className="mo mut">Edificio</p>
          <h1 className="sa" style={{ fontSize: "clamp(48px, 6vw, 88px)", marginTop: 12, maxWidth: 1000 }}>Un edificio que es un taller</h1>
          <div style={{ marginTop: 36, minHeight: "56vh", background: "url(/img/edificio/01_llegada.jpg) center/cover" }} role="img" aria-label="Llegada al edificio" />
        </section>
        <section className="wrap" style={{ paddingBottom: 64, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 48 }}>
          <div>
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Pisos</h2>
            {PISOS.map((x) => (
              <div key={x.p} style={{ display: "grid", gridTemplateColumns: "56px 8px 1fr", gap: 16, alignItems: "center", borderTop: "1px solid var(--ink)", padding: "14px 0" }}>
                <span className="sa" style={{ fontSize: 32 }}>{x.p}</span><span style={{ width: 8, height: 40, background: x.c }} />
                <span><span className="sc" style={{ fontSize: 26 }}>{x.n}</span><br /><span className="mo mut" style={{ fontSize: 11 }}>{x.d}</span></span>
              </div>
            ))}
          </div>
          <div id="llegar">
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Llegar</h2>
            {[["CI-13", "Metro", "Bajas del andén y subes directo al nivel −1, sin salir a la calle."], ["CI-11", "Autobús", "Bahía techada en la fachada norte, a 4 minutos del Ágora."], ["CI-08", "Carro", "Estacionamiento subterráneo con rampa y pasarela al Ágora."], ["CI-10", "Bicicleta", "Estacionamiento cubierto en el nivel −2."], ["CI-12", "Cola entre alumnos", "Desde la app MATRIZ, por rutas y horarios."]].map(([c, a, b]) => (
              <div key={a} style={{ display: "grid", gridTemplateColumns: "32px 1fr", gap: 14, borderTop: "1px solid var(--ink)", padding: "14px 0" }}>
                <Icon code={c} size={24} /><div><p className="sc" style={{ fontSize: 24 }}>{a}</p><p style={{ fontSize: 15, color: "var(--body)", marginTop: 4 }}>{b}</p></div>
              </div>
            ))}
          </div>
        </section>
        <section className="wrap" style={{ paddingBottom: 64 }}>
          <div className="grid3">
            {RENDERS.map(([f, t]) => (
              <figure key={f}><div style={{ aspectRatio: "16/10", background: `url(/img/edificio/${f}.jpg) center/cover` }} role="img" aria-label={t} /><figcaption className="mo mut" style={{ marginTop: 10, fontSize: 11 }}>{t}</figcaption></figure>
            ))}
          </div>
        </section>
        <section className="dark wrap" id="visita" style={{ paddingTop: 56, paddingBottom: 64 }}>
          <h2 className="sa" style={{ fontSize: 56 }}>Agenda una visita guiada</h2>
          <p className="lead" style={{ maxWidth: 520, marginTop: 14 }}>Recorremos la plaza, el Ágora y los cinco pisos de talleres. Dura 90 minutos y sale del Ágora.</p>
          <Visita />
        </section>
      </main>
      <Footer />
    </>
  );
}
