import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Tecnica from "@/components/Tecnica";
import { FACULTADES, OBRAS, fac } from "@/lib/data";
import { CALENDARIO_2028, REQUISITOS } from "@/lib/contenido";
import ObraCard from "@/components/ObraCard";
import CostosResumen from "@/components/CostosResumen";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import { TOMA_CARRERA } from "@/lib/tomas";
import { nv, tam } from "@/lib/texto";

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
  const obras = OBRAS.filter((o) => o.carrera === c.nombre);
  const otras = obras.length ? [] : OBRAS.filter((o) => o.facultad === f.id).slice(0, 3);
  const postular = `/admision/postular?facultad=${f.id}&carrera=${c.slug}`;
  return (
    <>
      <Nav />
      <main id="main">
        <section className="wrap" style={{ paddingTop: 40, paddingBottom: 48, display: "flex", flexWrap: "wrap", gap: 40, justifyContent: "space-between" }}>
          <div style={{ maxWidth: 820 }}>
            <p className="mo mut"><Link href="/facultades">Facultades</Link> / <Link href={`/facultades/${f.id}`}>{f.nombre}</Link> / Carrera</p>
            <h1 className="sa" style={{ fontSize: tam(c.nombre, 48, 6, 88), marginTop: 12 }}>{nv(c.nombre)}</h1>
            <p className="lead" style={{ marginTop: 20, maxWidth: 560 }}>{c.resumen} Licenciatura de 8 semestres en la facultad {f.nombre}, en {f.donde}.</p>
          </div>
          <div style={{ width: "min(400px, 100%)" }}>
            <div className="dark" style={{ padding: 16 }}><Tecnica tec={f.tec} color={f.color} cols={9} rows={4} seed={5} style={{ width: "100%", aspectRatio: "9/4" }} /></div>
            <Link href={postular} className="btn" style={{ background: f.color, color: "var(--ink)", width: "100%", marginTop: 12 }}><span>Postular a {c.nombre}</span><span>→</span></Link>
          </div>
        </section>
        {TOMA_CARRERA[c.nombre] && (
          <figure className="wrap" style={{ paddingBottom: 56 }}>
            <div style={{ aspectRatio: "21/9", background: `url(${TOMA_CARRERA[c.nombre].src}) 50% ${TOMA_CARRERA[c.nombre].foco ?? "50%"}/cover` }} role="img" aria-label={TOMA_CARRERA[c.nombre].alt} />
            <figcaption className="mo mut" style={{ marginTop: 10, fontSize: 11 }}>{TOMA_CARRERA[c.nombre].alt}</figcaption>
          </figure>
        )}
        <section className="wrap" style={{ paddingBottom: 72, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 48 }}>
          <Momento id="carrera-plan">
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Plan de estudios</h2>
            <ol className="mo" style={{ listStyle: "none" }}>
              {SEM.map((s, i) => (
                <li key={s} style={{ display: "grid", gridTemplateColumns: "60px 1fr", borderTop: "1px solid var(--ink)", padding: "13px 0" }}>
                  <span className="mut">S{i + 1}</span><span style={{ textTransform: "none", letterSpacing: 0, fontFamily: "Geist", fontSize: 15 }}>{s}</span>
                </li>
              ))}
            </ol>
          </Momento>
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

        <section className="wrap" style={{ paddingBottom: 64 }}>
          <div style={{ borderTop: "1px solid var(--ink)", paddingTop: 40 }}>
            <p className="mo mut">Obra del Tiraje · {obras.length ? c.nombre : f.nombre}</p>
            <h2 className="sa" style={{ fontSize: 40, marginTop: 10, marginBottom: 32 }}>Lo que sale de esta carrera</h2>
            <div className="grid3" style={{ rowGap: 48 }}>{(obras.length ? obras : otras).map((o) => <ObraCard key={o.slug} o={o} />)}</div>
          </div>
        </section>

        <section className="dark wrap cols2" style={{ paddingTop: 56, paddingBottom: 56 }} aria-label="Cómo entrar">
          <div>
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Requisitos</h2>
            {REQUISITOS.map((r) => <p key={r} style={{ borderTop: "1px solid currentColor", padding: "12px 0", fontSize: 16 }}>{r}</p>)}
            <h2 className="sc" style={{ fontSize: 34, margin: "32px 0 16px" }}>Fechas 2028</h2>
            {CALENDARIO_2028.slice(1, 4).map(([d, t]) => <p key={t} className="mo" style={{ display: "flex", justifyContent: "space-between", gap: 16, borderTop: "1px solid currentColor", padding: "12px 0" }}><span>{t}</span><span className="mut">{d}</span></p>)}
          </div>
          <div>
            <CostosResumen fac={f.id} />
            <Link href={postular} className="btn" style={{ background: f.color, color: "var(--ink)", width: "100%", marginTop: 32 }}><span>Postular a esta carrera</span><span>→</span></Link>
          </div>
        </section>
        <Siguiente pasos={[{ t: "Postular a esta carrera", h: postular }, { t: "Costos y becas", h: "/admision/costos" }]} />
      </main>
      <Footer />
    </>
  );
}
