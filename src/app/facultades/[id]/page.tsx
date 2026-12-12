import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Tecnica from "@/components/Tecnica";
import ObraCard from "@/components/ObraCard";
import { FACULTADES, OBRAS, fac } from "@/lib/data";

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
  const control = [f.color, "#c43893", "#8f2a6c", "#5a1c46", "#2b0f22", "#fff", "#cfcbc4", "#9A968F", "#6f6b65", "#0E0E13"];
  return (
    <>
      <Nav dark />
      <main id="main">
        <section className="dark" style={{ position: "relative", paddingTop: 36, paddingBottom: 24, overflow: "hidden" }}>
          <Registro style={{ right: "var(--pad)", top: 36 }} />
          <div className="wrap">
            <p className="mo mut"><Link href="/facultades">Facultades</Link> / {f.n} · Piso {f.piso}</p>
            <h1 className="sa" style={{ fontSize: "clamp(72px, 10.4vw, 150px)", marginTop: 12, lineHeight: 0.9 }}>{f.nombre}</h1>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 72%) 1fr", gap: 40, marginTop: 40, alignItems: "start" }}>
            <Tecnica tec={f.tec} color={f.color} cols={26} rows={9} seed={21} style={{ width: "100%", aspectRatio: "26/9" }} />
            <div style={{ paddingRight: "var(--pad)" }}>
              <p className="sa" style={{ fontSize: "clamp(36px, 4vw, 58px)", color: f.color }}>La matriz {f.verbo}.</p>
              <p className="lead" style={{ marginTop: 20 }}>{f.intro}</p>
              <Link href={`/admision?facultad=${f.id}#postular`} className="btn" style={{ background: f.color, color: "var(--ink)", marginTop: 28, width: "100%" }}><span>Postular a {f.nombre}</span><span>→</span></Link>
            </div>
          </div>
          <div className="wrap" style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 28 }}>
            <div style={{ display: "flex", gap: 2 }}>{control.map((c) => <span key={c} style={{ width: 22, height: 22, background: c }} />)}</div>
            <span className="mo mut hide-m" style={{ fontSize: 11 }}>Barra de control · {f.tecnica} · 26 × 9 celdas</span>
          </div>
          <dl className="mo wrap" style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-between", marginTop: 28 }}>
            <div style={{ borderTop: "1px solid rgba(255,255,255,.35)", paddingTop: 14, width: "100%", display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-between" }}>
              <span>{f.carreras.length} carreras</span><span>{f.maquinas.length} áreas de máquinas</span><span>{f.instrumento}: {f.instrumentoDetalle.toLowerCase()}</span><span>Piso {f.piso}</span>
            </div>
          </dl>
        </section>

        <section className="wrap" style={{ paddingTop: 56, paddingBottom: 64 }}>
          <p className="mo mut">Carreras · 8 semestres · licenciatura</p>
          <h2 className="sa" style={{ fontSize: "clamp(40px, 4vw, 56px)", marginTop: 12, marginBottom: 32 }}>{f.carreras.length} carreras en el piso {f.piso}</h2>
          {f.carreras.map((c, i) => (
            <Link key={c.slug} href={`/facultades/${f.id}/${c.slug}`} style={{ display: "grid", gridTemplateColumns: "56px minmax(220px, 1.4fr) 1fr 1fr auto", gap: 16, alignItems: "center", borderTop: "1px solid var(--ink)", minHeight: 92, padding: "12px 0" }}>
              <span className="mo mut">{f.piso}.{i + 1}</span>
              <span className="sc" style={{ fontSize: 38 }}>{c.nombre}</span>
              {c.talleres.map((t) => <span key={t.nombre} className="hide-m"><span style={{ fontSize: 16 }}>{t.nombre}</span><br /><span className="mo mut" style={{ fontSize: 11 }}>{t.detalle}</span></span>)}
              <span className="mo">Ver →</span>
            </Link>
          ))}
          <div style={{ borderTop: "1px solid var(--ink)" }} />
        </section>

        <section className="wrap" style={{ paddingBottom: 72, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 48 }}>
          <div style={{ gridColumn: "span 2", minHeight: 420, background: `url(${f.render}) center/cover` }} role="img" aria-label={`Taller de ${f.nombre}`} />
          <div>
            <p className="mo mut">Talleres del piso {f.piso}</p>
            <h2 className="sa" style={{ fontSize: 48, marginTop: 12 }}>Las máquinas se ganan</h2>
            <p className="lead" style={{ marginTop: 16 }}>Cada máquina pide una certificación. La obtienes con una inducción y una prueba en el taller, y la renuevas cada año desde la app.</p>
            <div className="mo" style={{ marginTop: 24 }}>
              {f.maquinas.map((m) => (
                <div key={m.nombre} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 70px", gap: 8, borderTop: "1px solid var(--ink)", padding: "13px 0" }}>
                  <span>{m.nombre}</span><span className="mut">{m.detalle}</span><span style={{ textAlign: "right" }}>Nivel {m.nivel}</span>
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
              {f.fotos.slice(obras.length, 3).map((p) => <div key={p} style={{ aspectRatio: "16/10", background: `url(/img/taller/${p}.jpg) center/cover` }} role="img" aria-label={`Taller de ${f.nombre}`} />)}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
