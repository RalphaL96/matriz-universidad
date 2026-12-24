import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Llegar from "@/components/Llegar";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import { HORARIOS, SEGURIDAD } from "@/lib/contenido";
import Visita from "./Visita";
import { fac } from "@/lib/data";
import { nv } from "@/lib/texto";
export const metadata = { title: "Edificio" };
const PISOS = [
  ...["codigo", "luz", "onda", "pigmento", "materia"].map((id) => fac(id)!).map((f) => ({ p: f.nivel, n: f.nombre, d: `Talleres en ${f.nivel}, aulas en ${f.aulas} · ${f.carreras.length} carreras`, c: f.color })),
  { p: "PB", n: "Ágora", d: "Cafetería, sala de exposiciones, biblioteca y plaza", c: "#9A968F" },
  { p: "S1", n: "Caja Negra y metro", d: "Auditorio, foyer y acceso directo al metro", c: "#9A968F" },
  { p: "S1", n: "Estacionamiento", d: "Carros, motos y bicicletas", c: "#9A968F" },
];
const RENDERS = [["/img/tomas/G-aerea-avila.jpg", "El edificio frente al Ávila"], ["/img/tomas/T17.jpg", "Plaza"], ["/img/tomas/T24.jpg", "Ágora"], ["/img/tomas/T18.jpg", "Terraza de Onda"], ["/img/tomas/T19.jpg", "Bajada al metro"], ["/img/tomas/T12.jpg", "Control de acceso del metro"], ["/img/tomas/V22.jpg", "Gradas del metro"], ["/img/tomas/V08.jpg", "Ágora con el pozo de luz"], ["/img/tomas/V06.jpg", "Exterior de Materia"], ["/img/tomas/V13.jpg", "Terraza de Código"], ["/img/tomas/V14.jpg", "Terraza de Luz frente al Ávila"], ["/img/tomas/G-terraza-materia.jpg", "Jardín en la terraza de Materia"], ["/img/tomas/T49.jpg", "Pasillo de Luz a primera hora"], ["/img/tomas/T52.jpg", "Pozo de luz"]];
export default function Edificio() {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="wrap" style={{ paddingTop: 40, paddingBottom: 48 }}>
          <p className="mo mut">Edificio</p>
          <h1 className="sa" style={{ fontSize: "clamp(min(10.2vw, 48px), 6vw, 88px)", marginTop: 12, maxWidth: 1000 }}>Un edificio que es un taller</h1>
          <Momento id="edificio-portada" style={{ marginTop: 36, minHeight: "56vh", background: "url(/img/tomas/T16.jpg) center/cover" }} role="img" aria-label="Llegada al edificio" />
          <a href="/edificio/ar" className="btn btn-ink" style={{ marginTop: 16, width: "100%", maxWidth: 520 }}><span>Recorre la maqueta en 3D y en realidad aumentada</span><span>→</span></a>
        </section>
        <section className="wrap" style={{ paddingBottom: 64, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 48 }}>
          <Momento id="edificio-pisos">
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>46 talleres, de PB a N8</h2>
            {PISOS.map((x) => (
              <div key={x.n} style={{ display: "grid", gridTemplateColumns: "64px 8px 1fr", gap: 16, alignItems: "center", borderTop: "1px solid var(--ink)", padding: "14px 0" }}>
                <span className="sa" style={{ fontSize: 32 }}>{x.p}</span><span style={{ width: 8, height: 40, background: x.c }} />
                <span><span className="sc" style={{ fontSize: 26 }}>{x.n}</span><br /><span className="mo mut" style={{ fontSize: 11 }}>{x.d}</span></span>
              </div>
            ))}
          </Momento>
          <Momento id="edificio-llegar"><Llegar /></Momento>
        </section>
        <section className="wrap cols2" style={{ paddingBottom: 64 }}>
          <div>
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Seguridad</h2>
            {SEGURIDAD.map((x) => <p key={x} style={{ borderTop: "1px solid var(--ink)", padding: "13px 0", fontSize: 16 }}>{x}</p>)}
          </div>
          <div>
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Horarios</h2>
            {HORARIOS.map(([k, v]) => <p key={k} className="mo" style={{ display: "flex", justifyContent: "space-between", gap: 16, borderTop: "1px solid var(--ink)", padding: "13px 0" }}><span>{nv(k)}</span><span className="mut">{v}</span></p>)}
          </div>
        </section>
        <section className="wrap" style={{ paddingBottom: 64 }}>
          <div className="grid3">
            {RENDERS.map(([f, t]) => (
              <figure key={f}><div style={{ aspectRatio: "16/10", background: `url(${f}) center/cover` }} role="img" aria-label={t} /><figcaption className="mo mut" style={{ marginTop: 10, fontSize: 11 }}>{t}</figcaption></figure>
            ))}
          </div>
        </section>
        <section className="dark wrap" id="visita" style={{ paddingTop: 56, paddingBottom: 64 }}>
          <h2 className="sa" style={{ fontSize: "clamp(36px, 10vw, 56px)" }}>Agenda una visita guiada</h2>
          <p className="lead" style={{ maxWidth: 520, marginTop: 14 }}>Recorremos la plaza, el Ágora y los talleres de las cinco facultades. Dura 90 minutos y sale del Ágora.</p>
          <Visita />
        </section>
        <Siguiente de="edificio" />
      </main>
      <Footer />
    </>
  );
}
