import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Tecnica from "@/components/Tecnica";
import ObraCard from "@/components/ObraCard";
import Compartir from "@/components/Compartir";
import Momento from "@/components/Momento";
import Carreras from "./Carreras";
import { FACULTADES, OBRAS, fac } from "@/lib/data";

// Resultado de Elige tu matriz: tiene su propia dirección para compartir (principio 6).
export function generateStaticParams() { return FACULTADES.map((f) => ({ id: f.id })); }
export async function generateMetadata({ params }: PageProps<"/elige/[id]">) {
  const f = fac((await params).id);
  return { title: f ? `Mi matriz: ${f.nombre}` : "Elige tu matriz", description: f ? `La matriz ${f.verbo}. ${f.intro}` : undefined };
}

export default async function Resultado({ params }: PageProps<"/elige/[id]">) {
  const f = fac((await params).id);
  if (!f) notFound();
  const obras = [...OBRAS.filter((o) => o.facultad === f.id), ...OBRAS.filter((o) => o.facultad !== f.id)].slice(0, 3);
  return (
    <>
      <Nav dark />
      <main id="main">
        <section className="dark wrap" style={{ paddingTop: 40, paddingBottom: 56 }}>
          <p className="mo mut"><Link href="/elige">Elige tu matriz</Link> / Resultado</p>
          <Momento id="elige-resultado" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 40, marginTop: 16, alignItems: "end" }}>
            <div>
              <p className="mo" style={{ color: f.color }}>Tu matriz es</p>
              <h1 className="sa" style={{ fontSize: "clamp(72px, 10vw, 150px)", lineHeight: 0.9, marginTop: 8 }}>{f.nombre}</h1>
              <p className="sa" style={{ fontSize: "clamp(32px, 3.6vw, 52px)", color: f.color, marginTop: 16 }}>La matriz {f.verbo}.</p>
              <p className="lead" style={{ marginTop: 16, maxWidth: 520 }}>{f.intro}</p>
            </div>
            <Tecnica tec={f.tec} color={f.color} cols={14} rows={8} seed={9} style={{ width: "100%", aspectRatio: "14/8" }} />
          </Momento>
          <Carreras fac={f.id} />
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 32 }}>
            <Compartir titulo={`Mi matriz es ${f.nombre}`} className="btn btn-line" texto="Compartir mi resultado" />
            <Link href="/elige" className="btn btn-line">Volver a empezar</Link>
          </div>
        </section>
        <section className="wrap" style={{ paddingTop: 56, paddingBottom: 72 }}>
          <p className="mo mut">Tres obras para empezar</p>
          <div className="grid3" style={{ rowGap: 48, marginTop: 24 }}>{obras.map((o) => <ObraCard key={o.slug} o={o} />)}</div>
        </section>
      </main>
      <Footer />
    </>
  );
}
