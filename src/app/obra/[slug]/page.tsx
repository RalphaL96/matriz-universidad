import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { OBRAS, fac } from "@/lib/data";
import ObraCard from "@/components/ObraCard";
import Compartir from "@/components/Compartir";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import { nv, tam } from "@/lib/texto";

export function generateStaticParams() { return OBRAS.map((o) => ({ slug: o.slug })); }
export async function generateMetadata({ params }: PageProps<"/obra/[slug]">) {
  const { slug } = await params; const o = OBRAS.find((x) => x.slug === slug); return { title: o?.titulo ?? "Obra" };
}

export default async function ObraPage({ params }: PageProps<"/obra/[slug]">) {
  const { slug } = await params;
  const o = OBRAS.find((x) => x.slug === slug);
  if (!o) notFound();
  const f = fac(o.facultad)!;
  const critica = o.pruebas.filter((p) => p.critica);
  const carrera = f.carreras.find((c) => c.nombre === o.carrera);
  const relacionadas = [...OBRAS.filter((x) => x.slug !== o.slug && x.facultad === o.facultad), ...OBRAS.filter((x) => x.slug !== o.slug && x.facultad !== o.facultad)].slice(0, 3);
  const contactar = `/aliados?obra=${o.slug}#solicitud`;
  return (
    <>
      <Nav />
      <main id="main">
        <section className="wrap" style={{ paddingTop: 32, paddingBottom: 56, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 56 }}>
          <div>
            <p className="mo mut"><Link href="/obra">Obra</Link> / <Link href={`/obra?anio=${o.anio}`}>Tiraje {o.anio}</Link> / <Link href={`/facultades/${f.id}`}>{f.nombre}</Link> / {carrera ? <Link href={`/facultades/${f.id}/${carrera.slug}`}>{o.carrera}</Link> : o.carrera}</p>
            <h1 className="sa" style={{ fontSize: tam(o.titulo, 44, 4.8, 68), marginTop: 14 }}>{nv(o.titulo)}</h1>
            <p style={{ fontSize: 20, marginTop: 20 }}>{o.alumno} <span className="mo mut" style={{ marginLeft: 12 }}>{o.carrera} · egresa en {o.anio}</span></p>
            {o.tutor && <p className="mo mut" style={{ marginTop: 8 }}>Tutoría · {o.tutor}{o.disponible && <span style={{ color: "var(--ink)", marginLeft: 12, whiteSpace: "nowrap" }}><span className="sq" style={{ background: f.color, marginRight: 8 }} />Disponible para encargos</span>}</p>}
            <Momento id="obra-pieza" as="figure" style={{ marginTop: 36 }}>
              <div style={{ background: "var(--paper-2)", padding: "48px 40px", display: "flex", justifyContent: "center" }}>
                <img src={o.pieza ?? o.portada} alt={`${o.titulo}, de ${o.alumno}`} style={{ maxHeight: 760, width: "auto" }} />
              </div>
              <figcaption className="mo mut" style={{ marginTop: 12, fontSize: 11 }}>{o.pieza ? "Tiraje · la obra se muestra entera, sin recortes" : "Proceso en el taller"}</figcaption>
            </Momento>
          </div>
          <div style={{ paddingTop: 30 }}>
            <p className="lead" style={{ fontSize: 18 }}>{o.resumen}</p>
            <dl className="mo" style={{ marginTop: 32 }}>
              {o.ficha.map(([k, v]) => <div key={k} style={{ display: "grid", gridTemplateColumns: "140px 1fr", borderTop: "1px solid var(--ink)", padding: "13px 0" }}><dt className="mut">{k}</dt><dd>{nv(v)}</dd></div>)}
              <div style={{ borderTop: "1px solid var(--ink)" }} />
            </dl>
            <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
              <Link href={contactar} className="btn btn-ink"><span>Contactar vía vinculación</span><span>→</span></Link>
              <Compartir titulo={`${o.titulo} · ${o.alumno}`} />
            </div>
            <p className="mo mut" style={{ marginTop: 12, fontSize: 10.5 }}>Vinculación pasa tu mensaje al autor. Sus datos personales no se publican.</p>
          </div>
        </section>

        {o.pruebas.length > 0 && (
          <section className="dark wrap" style={{ paddingTop: 56, paddingBottom: 64 }}>
            <p className="mo mut">Bitácora pública · registrada en la app MATRIZ</p>
            <h2 className="sa" style={{ fontSize: "clamp(36px, 4vw, 56px)", marginTop: 12 }}>Matriz, {o.pruebas.length} pruebas y un tiraje</h2>
            <Momento id="obra-bitacora" className="bitacora" style={{ marginTop: 40 }}>
              {o.matriz && (
                <div>
                  <img src={o.matriz.img} alt="Matriz: dibujo de partida" style={{ width: "100%", background: "var(--paper)" }} />
                  <p className="mo" style={{ marginTop: 10, fontSize: 11 }}>Matriz · {o.matriz.fecha}</p>
                  <p style={{ fontSize: 13, color: "var(--sub-d)", marginTop: 4 }}>{o.matriz.nota}</p>
                </div>
              )}
              <div>
                <ol style={{ listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(72px, 1fr))", gap: 9 }}>
                  {o.pruebas.map((p) => (
                    <li key={p.n}>
                      {p.img && <img src={p.img} alt={`Prueba ${p.n}`} style={{ width: "100%", aspectRatio: "3/4", objectFit: "contain", background: "#1c1c22" }} />}
                      <p className="mo mut" style={{ fontSize: 10, marginTop: 6 }}>P{String(p.n).padStart(2, "0")}</p>
                      <p className="mo" style={{ fontSize: 10 }}>{p.fecha}</p>
                    </li>
                  ))}
                </ol>
                {critica.map((p) => (
                  <blockquote key={p.n} style={{ border: "1px solid rgba(255,255,255,.25)", padding: "20px 24px", marginTop: 20 }}>
                    <p className="mo" style={{ color: f.color, fontSize: 11 }}>P{String(p.n).padStart(2, "0")} · {p.fecha} · crítica de la tutora</p>
                    <p style={{ fontSize: 17, lineHeight: 1.5, marginTop: 10, maxWidth: 900 }}>{nv(p.critica!)}</p>
                  </blockquote>
                ))}
              </div>
            </Momento>
          </section>
        )}

        <section className="wrap" style={{ paddingTop: 56, paddingBottom: 24 }}>
          <p className="mo mut">Obras relacionadas</p>
          <div className="grid3" style={{ rowGap: 48, marginTop: 24 }}>{relacionadas.map((x) => <ObraCard key={x.slug} o={x} />)}</div>
        </section>
        <Siguiente pasos={[{ t: `Conocer ${f.nombre}`, h: `/facultades/${f.id}` }, { t: "Contactar vía vinculación", h: contactar }]} />
      </main>
      <Footer />
    </>
  );
}
