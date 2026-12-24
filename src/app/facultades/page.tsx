import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Tecnica from "@/components/Tecnica";
import { FACULTADES } from "@/lib/data";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
export const metadata = { title: "Facultades" };
export default function Facultades() {
  return (
    <>
      <Nav dark />
      <main id="main" className="dark wrap" style={{ paddingTop: 48, paddingBottom: 80 }}>
        <p className="mo mut">Facultades</p>
        <h1 className="sa" style={{ fontSize: "clamp(min(10.2vw, 48px), 6vw, 88px)", marginTop: 12, maxWidth: 1000 }}>Cinco técnicas en un mismo&nbsp;edificio</h1>
        <Momento id="facultades-pisos" style={{ marginTop: 56 }}>
          {FACULTADES.map((f, i) => (
            <Link key={f.id} href={`/facultades/${f.id}`} className="fila fila-fac" style={{ borderTop: "1px solid rgba(255,255,255,.35)", padding: "24px 0" }}>
              <div><p className="mo mut">{f.n} · nivel {f.nivel}</p><h2 className="sa" style={{ fontSize: "clamp(36px, 10vw, 56px)", marginTop: 8 }}>{f.nombre}</h2><p className="mo" style={{ color: f.color, marginTop: 10 }}>La matriz {f.verbo} →</p></div>
              <Tecnica tec={f.tec} color={f.color} cols={16} rows={3} seed={i + 20} style={{ width: "100%", aspectRatio: "16/3" }} />
              <p className="lead">{f.intro}</p>
            </Link>
          ))}
        </Momento>
        <Siguiente plano dark pasos={[{ t: "Elige tu matriz", h: "/elige" }, { t: "Ver obra", h: "/obra" }]} />
      </main>
      <Footer />
    </>
  );
}
