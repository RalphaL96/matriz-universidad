import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Signo from "./Signo";
import { SIGNO_2027 } from "@/lib/signo2027";

export const metadata = { title: "UM 2027 · 91 obras en el signo" };
const COLS = Array.from({ length: 18 }, (_, i) => String.fromCharCode(65 + i));

export default function Signo2027() {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="wrap" style={{ paddingTop: 40, paddingBottom: 40 }}>
          <p className="mo mut"><Link href="/obra">Obra</Link> / Obra en el signo</p>
          <h1 className="sa" style={{ fontSize: "clamp(min(10.2vw, 48px), 6vw, 88px)", marginTop: 12 }}>UM 2027: 91 obras</h1>
          <p className="lead" style={{ maxWidth: 640, marginTop: 16 }}>Cada año el signo se llena con 91 obras de estudiantes, una por celda. Un jurado de las cinco facultades las elige en la convocatoria de marzo. La tinta del UM es el paspartú y cada obra se ve entera, con su autor, su técnica y su año.</p>
        </section>
        <section className="wrap" style={{ paddingBottom: 72 }}><Signo /></section>
        <section className="wrap" style={{ paddingBottom: 72 }}>
          <h2 className="sc" style={{ fontSize: 34, marginBottom: 8 }}>Índice de créditos</h2>
          <p className="mo mut" style={{ fontSize: 10.5, marginBottom: 20 }}>La coordenada de cada celda es su crédito: columna y fila</p>
          <div style={{ columns: "260px", columnGap: 32 }}>
            {COLS.map((c) => {
              const os = SIGNO_2027.filter((o) => o.celda.startsWith(c) && /^\d+$/.test(o.celda.slice(1))).sort((a, b) => a.fila - b.fila);
              if (!os.length) return null;
              return (
                <div key={c} style={{ breakInside: "avoid", marginBottom: 18 }}>
                  <p className="sa" style={{ fontSize: 22, borderBottom: "1px solid var(--ink)", paddingBottom: 4 }}>{c}</p>
                  {os.map((o) => (
                    <Link key={o.celda} href={`/obra/signo-2027/${o.celda}`} style={{ display: "grid", gridTemplateColumns: "34px 1fr", gap: 8, padding: "7px 0", borderBottom: "1px solid #d8d4cc" }}>
                      <span className="mo" style={{ fontSize: 10.5 }}>{o.celda}</span>
                      <span><span style={{ fontSize: 14, display: "block" }}>{o.titulo}</span><span className="mo mut" style={{ fontSize: 9.5 }}>{o.autor} · {o.tecnica} · {o.abrev}</span></span>
                    </Link>
                  ))}
                </div>
              );
            })}
          </div>
          <p className="mo mut" style={{ fontSize: 10.5, marginTop: 24 }}>Prototipo de tesis: las 91 obras y sus autores son muestras generadas para el manual de marca</p>
        </section>
        <section className="dark wrap" style={{ paddingTop: 56, paddingBottom: 64 }}>
          <h2 className="sa" style={{ fontSize: 48 }}>Tu obra en el UM 2028</h2>
          <p className="lead" style={{ maxWidth: 520, marginTop: 14 }}>La convocatoria abre en marzo para las cinco facultades. Si tu obra queda, firmas la cesión de uso por un año y el signo la lleva a la fachada, la papelería y esta página.</p>
          <Link href="/convocatorias" className="btn" style={{ background: "var(--paper)", color: "var(--ink)", marginTop: 24, display: "inline-flex", gap: 24 }}><span>Ver convocatorias</span><span>→</span></Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
