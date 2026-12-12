import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Tecnica from "@/components/Tecnica";
import { FACULTADES, fac } from "@/lib/data";

export function generateStaticParams() {
  return FACULTADES.flatMap((f) => f.carreras.map((c) => ({ id: f.id, carrera: c.slug })));
}
export async function generateMetadata({ params }: PageProps<"/facultades/[id]/[carrera]">) {
  const p = await params; return { title: fac(p.id)?.carreras.find((c) => c.slug === p.carrera)?.nombre ?? "Carrera" };
}

const SEM = ["Matriz: dibujo, color y taller común", "Primer taller de la facultad", "Técnica I y certificación nivel 1", "Técnica II y primer proyecto con bitácora", "Taller avanzado y certificación nivel 2", "Proyecto con aliado externo", "Proyecto de grado: matriz y pruebas", "Tiraje: pieza final y exposición de grado"];

export default async function CarreraPage({ params }: PageProps<"/facultades/[id]/[carrera]">) {
  const p = await params;
  const f = fac(p.id);
  const c = f?.carreras.find((x) => x.slug === p.carrera);
  if (!f || !c) notFound();
  return (
    <>
      <Nav />
      <main id="main">
        <section className="wrap" style={{ paddingTop: 40, paddingBottom: 48, display: "flex", flexWrap: "wrap", gap: 40, justifyContent: "space-between" }}>
          <div style={{ maxWidth: 820 }}>
            <p className="mo mut"><Link href="/facultades">Facultades</Link> / <Link href={`/facultades/${f.id}`}>{f.nombre}</Link> / Carrera</p>
            <h1 className="sa" style={{ fontSize: "clamp(48px, 6vw, 88px)", marginTop: 12 }}>{c.nombre}</h1>
            <p className="lead" style={{ marginTop: 20, maxWidth: 560 }}>{c.resumen} Licenciatura de 8 semestres en la facultad {f.nombre}, piso {f.piso}.</p>
          </div>
          <div style={{ width: "min(400px, 100%)" }}>
            <div className="dark" style={{ padding: 16 }}><Tecnica tec={f.tec} color={f.color} cols={9} rows={4} seed={5} style={{ width: "100%", aspectRatio: "9/4" }} /></div>
            <Link href={`/admision?facultad=${f.id}&carrera=${c.slug}#postular`} className="btn" style={{ background: f.color, color: "var(--ink)", width: "100%", marginTop: 12 }}><span>Postular a {c.nombre}</span><span>→</span></Link>
          </div>
        </section>
        <section className="wrap" style={{ paddingBottom: 72, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 48 }}>
          <div>
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Plan de estudios</h2>
            <ol className="mo" style={{ listStyle: "none" }}>
              {SEM.map((s, i) => (
                <li key={s} style={{ display: "grid", gridTemplateColumns: "60px 1fr", borderTop: "1px solid var(--ink)", padding: "13px 0" }}>
                  <span className="mut">S{i + 1}</span><span style={{ textTransform: "none", letterSpacing: 0, fontFamily: "Geist", fontSize: 15 }}>{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Talleres de la carrera</h2>
            {c.talleres.map((t) => (
              <div key={t.nombre} style={{ borderTop: "1px solid var(--ink)", padding: "16px 0" }}>
                <p className="sc" style={{ fontSize: 28 }}>{t.nombre}</p><p className="mo mut" style={{ marginTop: 6 }}>{t.detalle}</p>
              </div>
            ))}
            <h2 className="sc" style={{ fontSize: 34, margin: "32px 0 16px" }}>Perfil de egreso</h2>
            <p className="lead">Egresas con un portafolio público de proyectos con su bitácora completa, las certificaciones de las máquinas de tu facultad y una pieza en la exposición de grado.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
