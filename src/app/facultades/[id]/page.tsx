import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Tecnica from "@/components/Tecnica";
import ObraCard from "@/components/ObraCard";
import { FACULTADES, OBRAS, EVENTOS, fac } from "@/lib/data";
import { DOCENTES } from "@/lib/contenido";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import { TOMAS_FACULTAD } from "@/lib/tomas";
import { nv } from "@/lib/texto";
import { Voz } from "@/components/Sonido";

export function generateStaticParams() { return FACULTADES.map((f) => ({ id: f.id })); }
export async function generateMetadata({ params }: PageProps<"/facultades/[id]">) {
  const f = fac((await params).id); return { title: f?.nombre ?? "Facultad" };
}

function Registro({ style }: { style: React.CSSProperties }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" style={{ position: "absolute", ...style }} aria-hidden="true">
      <circle cx="14" cy="14" r="9" fill="none" stroke="#fff" strokeWidth="1.5" /><path d="M14 0V28M0 14H28" stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
}

export default async function FacultadPage({ params }: PageProps<"/facultades/[id]">) {
  const f = fac((await params).id);
  if (!f) notFound();
  const obras = OBRAS.filter((o) => o.facultad === f.id);
  const docentes = DOCENTES.filter((d) => d.fac === f.id);
  const eventos = EVENTOS.filter((e) => e.fac === f.id);
  const control = [f.color, "#c43893", "#8f2a6c", "#5a1c46", "#2b0f22", "#fff", "#cfcbc4", "#9A968F", "#6f6b65", "#0E0E13"];
  return (
    <>
      <Nav dark />
      <main id="main">
        <section className="dark" style={{ position: "relative", paddingTop: 36, paddingBottom: 24, overflow: "hidden" }}>
          <Registro style={{ right: "var(--pad)", top: 36 }} />
          <div className="wrap">
            <p className="mo mut"><Link href="/facultades">Facultades</Link> / {f.n} · Nivel {f.nivel}</p>
            <h1 className="sa" style={{ fontSize: "clamp(min(16vw, 72px), 10.4vw, 150px)", marginTop: 12, lineHeight: 0.9 }}>{f.nombre}</h1>
          </div>
          <Momento id="facultad-portada" className="portada-fac" style={{ marginTop: 40 }}>
            <Tecnica tec={f.tec} color={f.color} cols={26} rows={9} seed={21} style={{ width: "100%", aspectRatio: "26/9" }} />
            <div style={{ paddingRight: "var(--pad)" }}>
              <p className="sa" style={{ fontSize: "clamp(36px, 4vw, 58px)", color: f.color }}>La matriz {f.verbo}.</p>
              <p className="lead" style={{ marginTop: 20 }}>{f.intro}</p>
              <Link href={`/admision/postular?facultad=${f.id}`} className="btn" style={{ background: f.color, color: "var(--ink)", marginTop: 28, width: "100%" }}><span>Postular a {f.nombre}</span><span>→</span></Link>
            </div>
          </Momento>
          <div className="wrap" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 24, marginTop: 28 }}>
            <div style={{ display: "flex", gap: 2 }}>{control.map((c) => <span key={c} style={{ width: 22, height: 22, background: c }} />)}</div>
            <span className="mo mut hide-m" style={{ fontSize: 11 }}>Barra de control · {f.tecnica} · 26 × 9 celdas</span>
            <Voz fac={f.id} nombre={f.nombre} />
          </div>
          <dl className="mo wrap" style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-between", marginTop: 28 }}>
            <div style={{ borderTop: "1px solid rgba(255,255,255,.35)", paddingTop: 14, width: "100%", display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-between" }}>
              <span>{f.carreras.length} carreras</span><span>{f.maquinas.length} áreas de máquinas</span><span>{f.instrumento}: {f.instrumentoDetalle.toLowerCase()}</span><span>Talleres en {f.nivel}, aulas en {f.aulas}</span>
            </div>
          </dl>
        </section>

        <section className="wrap" id="carreras" style={{ paddingTop: 56, paddingBottom: 64 }}>
          <p className="mo mut">Carreras · 8 semestres · licenciatura</p>
          <h2 className="sa" style={{ fontSize: "clamp(40px, 4vw, 56px)", marginTop: 12, marginBottom: 32 }}>{f.carreras.length} carreras en {f.donde}</h2>
          {f.carreras.map((c, i) => (
            <Link key={c.slug} href={`/facultades/${f.id}/${c.slug}`} className="fila fila-plan" style={{ borderTop: "1px solid var(--ink)", minHeight: 92, padding: "12px 0" }}>
              <span className="mo mut">{f.n}.{i + 1}</span>
              <span className="sc" style={{ fontSize: 38 }}>{nv(c.nombre)}</span>
              {c.talleres.map((t) => <span key={t.nombre} className="hide-m"><span style={{ fontSize: 16 }}>{t.nombre}</span><br /><span className="mo mut" style={{ fontSize: 11 }}>{t.detalle}</span></span>)}
              <span className="mo">Ver →</span>
            </Link>
          ))}
          <div style={{ borderTop: "1px solid var(--ink)" }} />
        </section>

        <section className="wrap" style={{ paddingBottom: 72, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 48 }}>
          <Momento id="facultad-taller" className="span2" style={{ minHeight: 420, background: `url(${f.render}) center/cover` }} role="img" aria-label={`Taller de ${f.nombre}`} />
          <div>
            <p className="mo mut">Talleres · nivel {f.nivel}</p>
            <h2 className="sa" style={{ fontSize: 48, marginTop: 12 }}>Las máquinas se ganan</h2>
            <p className="lead" style={{ marginTop: 16 }}>Cada máquina pide una certificación. La obtienes con una inducción y una prueba en el taller, y la renuevas cada año desde la app.</p>
            <div className="mo" style={{ marginTop: 24 }}>
              {f.maquinas.map((m) => (
                <div key={m.nombre} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 78px", gap: 8, borderTop: "1px solid var(--ink)", padding: "13px 0" }}>
                  <span>{nv(m.nombre)}</span><span className="mut">{nv(m.detalle)}</span><span style={{ textAlign: "right" }}>Cert. {m.nivel}</span>
                </div>
              ))}
              <div style={{ borderTop: "1px solid var(--ink)" }} />
            </div>
          </div>
        </section>

        <section className="wrap" style={{ paddingBottom: 80 }}>
          <div style={{ borderTop: "1px solid var(--ink)", paddingTop: 40 }}>
            <p className="mo mut">Obra de {f.nombre}</p>
            <h2 className="sa" style={{ fontSize: 40, marginTop: 10, marginBottom: 32 }}>Del taller al Tiraje</h2>
            <div className="grid3" style={{ rowGap: 48 }}>
              {obras.map((o) => <ObraCard key={o.slug} o={o} />)}
              {TOMAS_FACULTAD[f.id].slice(obras.length, 3).map((t) => <figure key={t.src}><div style={{ aspectRatio: "16/10", background: `url(${t.src}) center/cover` }} role="img" aria-label={t.alt} /><figcaption className="mo mut" style={{ marginTop: 10, fontSize: 11 }}>{t.alt}</figcaption></figure>)}
            </div>
          </div>
        </section>

        <section className="wrap cols2" style={{ paddingBottom: 72 }}>
          <div>
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Docentes de {f.nombre}</h2>
            {docentes.map((d) => (
              <div key={d.nombre} style={{ display: "flex", justifyContent: "space-between", gap: 16, borderTop: "1px solid var(--ink)", padding: "14px 0" }}>
                <span style={{ fontSize: 17 }}>{nv(d.nombre)}</span><span className="mo mut" style={{ textAlign: "right" }}>{nv(d.area)}</span>
              </div>
            ))}
            <div style={{ borderTop: "1px solid var(--ink)" }} />
          </div>
          <div>
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Eventos de {f.nombre}</h2>
            {eventos.map((e) => (
              <Link key={e.slug} href={`/agenda/${e.slug}`} style={{ display: "grid", gridTemplateColumns: "90px 1fr auto", gap: 12, alignItems: "baseline", borderTop: "1px solid var(--ink)", padding: "14px 0" }}>
                <span><span className="sa" style={{ fontSize: 32 }}>{e.dia}</span> <span className="mo">{e.mes}</span></span>
                <span className="sc" style={{ fontSize: 24 }}>{nv(e.titulo)}</span><span className="mo">{e.hora} →</span>
              </Link>
            ))}
            {eventos.length === 0 && <p className="lead" style={{ borderTop: "1px solid var(--ink)", paddingTop: 14 }}>Sin eventos este mes.</p>}
            <div style={{ borderTop: "1px solid var(--ink)" }} />
          </div>
        </section>
        <Siguiente pasos={[{ t: `Ver carreras de ${f.nombre}`, h: `/facultades/${f.id}#carreras` }, { t: `Obra de ${f.nombre}`, h: `/obra?facultad=${f.id}` }]} />
      </main>
      <Footer />
    </>
  );
}
