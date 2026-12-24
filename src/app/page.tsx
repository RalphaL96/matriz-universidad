import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Tecnica from "@/components/Tecnica";
import ObraCard from "@/components/ObraCard";
import Momento from "@/components/Momento";
import { PUERTAS } from "@/lib/sitio";
import { FACULTADES, OBRAS, EVENTOS, fac } from "@/lib/data";
import { nv } from "@/lib/texto";

const PASOS = [
  ["01", "Matriz", "Entras a una facultad, que es una técnica. Recibes tu kit, tu carnet y tu primer taller."],
  ["02", "Prueba", "Te certificas en cada máquina y registras cada intento en tu bitácora, con la crítica de tus docentes."],
  ["03", "Tiraje", "Egresas con un portafolio que ya es público y con tu obra en la exposición de grado."],
];

export default function Home() {
  return (
    <>
      <div className="dark"><Nav dark /></div>
      <main id="main">
        <section className="dark wrap" style={{ paddingTop: 40, paddingBottom: 56 }}>
          <Momento id="portada-umbral" style={{ display: "flex", flexWrap: "wrap", gap: 40, justifyContent: "space-between" }}>
            <h1 className="sa hang" style={{ fontSize: "clamp(52px, 6.4vw, 92px)", maxWidth: 900, marginLeft: "0.5em" }}>
              <span className="q">¿</span>Dónde empieza una obra?
            </h1>
            <div style={{ maxWidth: 424 }}>
              <p className="lead">Universidad Matriz organiza las artes aplicadas por medios y no por disciplinas. Cinco facultades, un edificio y un mismo método: matriz, prueba y tiraje.</p>
              <Link href="/elige" className="mo" style={{ marginTop: 28, display: "flex", gap: 10, alignItems: "center", fontSize: 13 }}><span style={{ width: 28, height: 1, background: "#fff" }} />Elige tu matriz →</Link>
            </div>
          </Momento>
          <Momento id="portada-tramas" className="grid5" style={{ marginTop: 72 }}>
            {FACULTADES.map((f, i) => (
              <Link key={f.id} href={`/facultades/${f.id}`} style={{ display: "block" }}>
                <p className="mo mut" style={{ fontSize: 11, marginBottom: 12 }}>{f.n} · {f.nivel} · {f.carreras.length} carreras</p>
                <Tecnica tec={f.tec} color={f.color} cols={7} rows={10} seed={i + 3} style={{ width: "100%", aspectRatio: "7/10", display: "block" }} />
                <div style={{ display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 4, justifyContent: "space-between", alignItems: "baseline", borderTop: "1px solid rgba(255,255,255,.35)", marginTop: 12, paddingTop: 12 }}>
                  <span className="sc" style={{ fontSize: "clamp(22px, 2.2vw, 30px)" }}>{f.nombre}</span>
                  <span className="mo" style={{ color: f.color, whiteSpace: "nowrap" }}>{f.verbo} →</span>
                </div>
              </Link>
            ))}
          </Momento>
        </section>

        <section className="wrap" style={{ paddingTop: 56, paddingBottom: 80 }}>
          <p className="mo mut">02 · Obra</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "end", justifyContent: "space-between", marginTop: 12, marginBottom: 48 }}>
            <h2 className="sa" style={{ fontSize: "clamp(44px, 4.5vw, 64px)" }}>Tiraje 2027</h2>
            <p className="lead" style={{ maxWidth: 420 }}>Cada proyecto se publica con su bitácora completa. Ves la matriz, todas las pruebas y la pieza final.</p>
            <Link href="/obra" className="mo" style={{ fontSize: 13, borderBottom: "1px solid var(--ink)", paddingBottom: 4 }}>Ver el Tiraje completo →</Link>
          </div>
          <Momento id="portada-tiraje" className="grid3" style={{ rowGap: 56 }}>{OBRAS.filter((o) => o.anio === 2027).map((o) => <ObraCard key={o.slug} o={o} />)}</Momento>
        </section>

        <section className="dark wrap" style={{ paddingTop: 48, paddingBottom: 80 }} id="metodo">
          <p className="mo mut">03 · Método</p>
          <Momento id="portada-metodo" className="grid3" style={{ marginTop: 40 }}>
            {PASOS.map(([n, t, d]) => (
              <div key={n} style={{ borderTop: "2px solid #fff", paddingTop: 18 }}>
                <p className="mo mut">{n}</p>
                <h3 className="sa" style={{ fontSize: "clamp(36px, 10vw, 56px)", marginTop: 12 }}>{t}</h3>
                <p className="lead" style={{ marginTop: 16, maxWidth: 380 }}>{d}</p>
              </div>
            ))}
          </Momento>
        </section>

        <section className="wrap" style={{ paddingTop: 64, paddingBottom: 64, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 48 }}>
          <Momento id="portada-edificio" style={{ minHeight: 420, background: "url(/img/tomas/T16.jpg) center/cover" }} className="span2" role="img" aria-label="Render del edificio de Universidad Matriz" />
          <div>
            <p className="mo mut">04 · Edificio</p>
            <h2 className="sa" style={{ fontSize: "clamp(36px, 10vw, 56px)", marginTop: 12 }}>Un edificio que es un taller</h2>
            <p className="lead" style={{ marginTop: 20 }}>Los talleres de las cinco facultades rodean el Ágora y suben ocho niveles sobre ella. Bajas del metro y entras directo a la plaza.</p>
            <dl className="mo" style={{ marginTop: 28 }}>
              {[["Metro", "acceso directo · nivel −1"], ["Autobús", "bahía en la fachada sur"], ["Carro", "estacionamiento subterráneo"], ["Talleres", "46, de PB a N8"]].map(([a, b]) => (
                <div key={a} style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--ink)", padding: "12px 0" }}><dt>{a}</dt><dd className="mut">{b}</dd></div>
              ))}
            </dl>
            <Link href="/edificio" className="btn btn-ink" style={{ marginTop: 24 }}>Conocer el edificio →</Link>
          </div>
        </section>

        <section className="wrap" style={{ paddingTop: 24, paddingBottom: 72 }}>
          <p className="mo mut">05 · Agenda</p>
          <h2 className="sa" style={{ fontSize: 44, marginTop: 10, marginBottom: 28 }}>Este mes en MATRIZ</h2>
          {EVENTOS.slice(0, 3).map((e) => {
            const f = fac(e.fac)!;
            return (
              <Link href={`/agenda/${e.slug}`} key={e.slug} className="fila fila-evento" style={{ borderTop: "1px solid var(--ink)", minHeight: 96 }}>
                <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}><span className="sa" style={{ fontSize: 52 }}>{e.dia}</span><span className="mo">{e.mes}</span></span>
                <span className="mo mut" style={{ display: "flex", gap: 8, alignItems: "center" }}><span className="sq" style={{ background: f.color }} />{e.tipo}</span>
                <span className="sc" style={{ fontSize: 30 }}>{nv(e.titulo)}</span>
                <span className="mo hide-m">{e.hora} →</span>
              </Link>
            );
          })}
          <div style={{ borderTop: "1px solid var(--ink)" }} />
          <Link href="/agenda" className="mo" style={{ display: "inline-block", marginTop: 20, borderBottom: "1px solid var(--ink)", paddingBottom: 4 }}>Ver toda la agenda →</Link>
        </section>

        <section className="dark wrap" style={{ paddingTop: 64, paddingBottom: 64, display: "flex", flexWrap: "wrap", gap: 48, justifyContent: "space-between" }}>
          <div style={{ maxWidth: 720 }}>
            <p className="mo mut">06 · Admisión 2028</p>
            <h2 className="sa" style={{ fontSize: "clamp(min(10.2vw, 44px), 5.3vw, 76px)", marginTop: 12 }}>Postulaciones del 3 de mayo al 31 de julio</h2>
            <div style={{ display: "flex", gap: 16, marginTop: 36, flexWrap: "wrap" }}>
              <Link href="/admision/postular" className="btn btn-paper">Postular →</Link>
              <Link href="/admision" className="btn btn-line">Ver requisitos</Link>
            </div>
          </div>
          <Tecnica tec="PIG" color="#F644B9" cols={14} rows={6} seed={11} style={{ width: "min(560px, 100%)", aspectRatio: "14/6", alignSelf: "center" }} />
        </section>

        <section className="wrap" aria-label="Información para" style={{ paddingTop: 48, paddingBottom: 56 }}>
          <p className="mo mut">07 · Información para</p>
          <ul style={{ listStyle: "none", marginTop: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", borderTop: "1px solid var(--ink)" }}>
            {PUERTAS.map(([t, h]) => (
              <li key={t} style={{ borderBottom: "1px solid var(--ink)" }}><Link href={h} className="sc" style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "20px 16px 20px 0", fontSize: 28 }}>{t}<span className="mo">→</span></Link></li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
