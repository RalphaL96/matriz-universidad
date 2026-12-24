import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cabecera from "@/components/Cabecera";
import CostosResumen from "@/components/CostosResumen";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import { CALENDARIO_2028, CARPETA_EJEMPLOS, FAQ, REQUISITOS } from "@/lib/contenido";
import { nv } from "@/lib/texto";
export const metadata = { title: "Admisión 2028" };

// Admisión (S08): la información vive aquí y la acción en Postular, con su propia dirección.
const PASOS = [["01", "Postula en línea", "Del 3 de mayo al 31 de julio. Eliges facultad y carrera."], ["02", "Trae tu carpeta", "Diez piezas tuyas, en papel o en pantalla. No importa la técnica."], ["03", "Entrevista y taller de prueba", "Un día en el taller de tu facultad, con una consigna y un docente."], ["04", "Resultado", "En la app MATRIZ y por correo, una semana después de los talleres."]];
export default function Admision() {
  return (
    <>
      <Nav />
      <main id="main">
        <Cabecera migas="Admisión 2028" titulo="Postulaciones del 3 de mayo al 31 de julio" lead="Cómo se entra a MATRIZ, paso a paso y sin sorpresas. Cuando lo tengas claro, postulas en una página aparte y sales con tu cuenta creada.">
          <ol style={{ listStyle: "none", marginTop: 48, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 24 }}>
            {PASOS.map(([n, t, d]) => (
              <li key={n} style={{ borderTop: "2px solid var(--ink)", paddingTop: 14 }}><p className="mo mut">{n}</p><p className="sc" style={{ fontSize: 30, marginTop: 8 }}>{t}</p><p style={{ fontSize: 15, color: "var(--body)", marginTop: 8, lineHeight: 1.5 }}>{d}</p></li>
            ))}
          </ol>
        </Cabecera>
        <figure className="wrap" style={{ paddingBottom: 40 }}><div style={{ aspectRatio: "21/8", background: "url(/img/tomas/T46.jpg) center/cover" }} role="img" aria-label="Oficina de admisión en planta baja" /></figure>

        <section className="dark wrap" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <h2 className="sc" style={{ fontSize: 36, marginBottom: 20 }}>Calendario 2028</h2>
          <Momento id="admision-calendario" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 20 }}>
            {CALENDARIO_2028.map(([d, t, x]) => (
              <div key={t} style={{ borderTop: `2px solid ${t.startsWith("Cierre") ? "var(--pig)" : "#fff"}`, paddingTop: 12 }}>
                <p className="sa" style={{ fontSize: 34, color: t.startsWith("Cierre") ? "var(--pig)" : undefined }}>{d}</p>
                <p className="sc" style={{ fontSize: 22, marginTop: 8 }}>{t}</p>
                <p className="mo mut" style={{ marginTop: 6, fontSize: 11 }}>{x}</p>
              </div>
            ))}
          </Momento>
        </section>

        <section className="wrap cols2" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <div>
            <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Requisitos</h2>
            {REQUISITOS.map((r) => <p key={r} style={{ borderTop: "1px solid var(--ink)", padding: "13px 0", fontSize: 16 }}>{r}</p>)}
            <h2 className="sc" style={{ fontSize: 36, margin: "36px 0 16px" }}>Qué llevar en la carpeta</h2>
            {CARPETA_EJEMPLOS.map(([f, d]) => <p key={f} style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 12, borderTop: "1px solid var(--ink)", padding: "13px 0" }}><span className="mo">{f}</span><span style={{ fontSize: 15, color: "var(--body)" }}>{d}</span></p>)}
            <div style={{ borderTop: "1px solid var(--ink)" }} />
          </div>
          <div id="costos">
            <CostosResumen />
            <h2 className="sc" style={{ fontSize: 36, margin: "40px 0 16px" }}>La entrevista</h2>
            <p className="lead">Dura 20 minutos, el mismo día del taller de prueba. Hablas de tu carpeta con un docente de la facultad. No hay respuestas correctas: queremos ver cómo pruebas.</p>
          </div>
        </section>

        <section className="wrap" style={{ paddingBottom: 56 }} aria-label="Preguntas frecuentes">
          <h2 className="sc" style={{ fontSize: 36, marginBottom: 16 }}>Preguntas frecuentes</h2>
          {FAQ.map(([q, a]) => (
            <details key={q} style={{ borderTop: "1px solid var(--ink)", padding: "16px 0" }}>
              <summary className="sc" style={{ fontSize: 24, cursor: "pointer" }}>{nv(q)}</summary>
              <p className="lead" style={{ marginTop: 10, maxWidth: 720 }}>{nv(a)}</p>
            </details>
          ))}
          <div style={{ borderTop: "1px solid var(--ink)" }} />
        </section>

        <section className="dark wrap" id="postular" style={{ paddingTop: 56, paddingBottom: 64, display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between", alignItems: "end" }}>
          <div style={{ maxWidth: 640 }}>
            <h2 className="sa" style={{ fontSize: "clamp(36px, 10vw, 56px)" }}>Postular</h2>
            <p className="lead" style={{ marginTop: 14 }}>Tres pasos: tus datos, tu carrera y tu representante. Puedes dejarlo a medias y seguir después en este mismo navegador.</p>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/edificio#visita" className="btn btn-line">Agendar visita</Link>
            <Link href="/admision/postular" className="btn btn-paper"><span>Empezar postulación</span><span>→</span></Link>
          </div>
        </section>
        <Siguiente de="admision" />
      </main>
      <Footer />
    </>
  );
}
