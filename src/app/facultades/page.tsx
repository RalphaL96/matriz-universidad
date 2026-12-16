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
        <h1 className="sa" style={{ fontSize: "clamp(48px, 6vw, 88px)", marginTop: 12, maxWidth: 1000 }}>Cinco técnicas, una para cada piso</h1>
        <Momento id="facultades-pisos" style={{ marginTop: 56 }}>
          {FACULTADES.map((f, i) => (
            <Link key={f.id} href={`/facultades/${f.id}`} style={{ display: "grid", gridTemplateColumns: "minmax(160px, 1fr) 2fr minmax(200px, 1.2fr)", gap: 32, alignItems: "center", borderTop: "1px solid rgba(255,255,255,.35)", padding: "24px 0" }}>
              <div><p className="mo mut">{f.n} · piso {f.piso}</p><h2 className="sa" style={{ fontSize: 56, marginTop: 8 }}>{f.nombre}</h2><p className="mo" style={{ color: f.color, marginTop: 10 }}>La matriz {f.verbo} →</p></div>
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
