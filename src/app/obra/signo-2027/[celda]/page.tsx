import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { Credito, Pieza } from "../Signo";
import { SIGNO_2027, obraSigno } from "@/lib/signo2027";
import { fac } from "@/lib/data";

export function generateStaticParams() { return SIGNO_2027.map((o) => ({ celda: o.celda })); }
export async function generateMetadata({ params }: PageProps<"/obra/signo-2027/[celda]">) {
  const o = obraSigno((await params).celda); return { title: o ? `${o.titulo} · ${o.autor} · UM 2027` : "UM 2027" };
}

export default async function ObraCelda({ params }: PageProps<"/obra/signo-2027/[celda]">) {
  const o = obraSigno((await params).celda);
  if (!o) notFound();
  const f = fac(o.fac)!;
  const ant = SIGNO_2027[(o.n - 2 + 91) % 91], sig = SIGNO_2027[o.n % 91];
  return (
    <>
      <Nav />
      <main id="main" className="wrap" style={{ paddingTop: 40, paddingBottom: 72 }}>
        <p className="mo mut"><Link href="/obra">Obra</Link> / <Link href={`/obra/signo-2027?c=${o.celda}`}>UM 2027</Link> / {o.celda}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 48, marginTop: 24, alignItems: "start" }}>
          <Pieza o={o} alto="min(72vh, 680px)" />
          <div>
            <Credito o={o} grande />
            <dl className="mo" style={{ fontSize: 11, marginTop: 24, display: "grid", gridTemplateColumns: "auto 1fr", gap: "10px 20px", borderTop: "1px solid var(--ink)", paddingTop: 14 }}>
              <dt className="mut">Carrera</dt><dd><Link href={`/facultades/${f.id}`} style={{ borderBottom: "1px solid var(--ink)" }}>{o.carrera}</Link></dd>
              <dt className="mut">Facultad</dt><dd>{f.nombre} · nivel {f.nivel}</dd>
              <dt className="mut">Semestre</dt><dd>{o.semestre}.º</dd>
              <dt className="mut">Original</dt><dd>{o.formato}</dd>
              <dt className="mut">En el signo</dt><dd>Celda {o.celda} · columna {o.celda[0]}, fila {o.fila + 1}</dd>
            </dl>
            <p className="mo mut" style={{ fontSize: 10.5, marginTop: 16 }}>Dónde está en el UM</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(18, 1fr)", gridTemplateRows: "repeat(9, 1fr)", aspectRatio: "2 / 1", width: 216, marginTop: 8 }} aria-hidden>
              {SIGNO_2027.map((x) => <span key={x.celda} style={{ gridColumn: x.col + 1, gridRow: x.fila + 1, background: x.celda === o.celda ? f.color : "var(--ink)" }} />)}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 28 }}>
              <Link href={`/obra/signo-2027/${ant.celda}`} className="btn btn-line"><span>← {ant.celda}</span><span /></Link>
              <Link href={`/obra/signo-2027/${sig.celda}`} className="btn btn-line"><span>{sig.celda} →</span><span /></Link>
            </div>
            <Link href={`/obra/signo-2027?c=${o.celda}`} className="btn btn-ink" style={{ width: "100%", marginTop: 8 }}><span>Ver las 91 en el signo</span><span>→</span></Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
