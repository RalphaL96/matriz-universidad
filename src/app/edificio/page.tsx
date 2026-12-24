import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Llegar from "@/components/Llegar";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import { ESPACIOS, HORARIOS, SEGURIDAD } from "@/lib/contenido";
import Link from "next/link";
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
        <section className="wrap" id="espacios" style={{ paddingBottom: 64 }}>
          <Momento id="edificio-espacios">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: 24, marginBottom: 8 }}>
              <h2 className="sa" style={{ fontSize: "clamp(40px, 5vw, 72px)" }}>Los espacios</h2>
              <Link href="/universidad#ubica" className="btn btn-line"><span>Ubica tu clase en el mapa 3D</span><span>→</span></Link>
            </div>
            {ESPACIOS.map((g) => (
              <div key={g.grupo} style={{ marginTop: 40 }}>
                <p style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid var(--ink)", paddingTop: 12, marginBottom: 16 }}><span className="sc" style={{ fontSize: 30 }}>{g.grupo}</span><span className="mo mut" style={{ fontSize: 11 }}>{g.nivel}</span></p>
                <div className="espacios">
                  {g.items.map((x) => (
                    <figure key={x.toma.src}>
                      <div style={{ aspectRatio: "16/10", background: `url(${x.toma.src}) center/cover` }} role="img" aria-label={x.toma.alt} />
                      <figcaption style={{ marginTop: 10 }}><span className="sc" style={{ fontSize: 20 }}>{x.t}</span>{x.toma.alt !== x.t && <><br /><span className="mo mut" style={{ fontSize: 11 }}>{x.toma.alt}</span></>}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ))}
          </Momento>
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
