import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Formulario from "@/components/Formulario";
import Siguiente from "@/components/Siguiente";
import { fac } from "@/lib/data";
import { CONVOCATORIAS, convocatoria } from "@/lib/contenido";
import { nv, tam } from "@/lib/texto";

export function generateStaticParams() { return CONVOCATORIAS.map((c) => ({ slug: c.slug })); }
export async function generateMetadata({ params }: PageProps<"/convocatorias/[slug]">) {
  const c = convocatoria((await params).slug); return { title: c?.titulo ?? "Convocatoria", description: c?.resumen };
}

export default async function ConvocatoriaPage({ params }: PageProps<"/convocatorias/[slug]">) {
  const c = convocatoria((await params).slug);
  if (!c) notFound();
  const f = c.fac !== "todas" ? fac(c.fac) : undefined;
  return (
    <>
      <Nav />
      <main id="main">
        <section className="wrap cols2" style={{ paddingTop: 40, paddingBottom: 56 }}>
          <div>
            <p className="mo mut"><Link href="/convocatorias">Convocatorias</Link> / {c.tipo}</p>
            <h1 className="sa" style={{ fontSize: tam(c.titulo, 40, 5, 72), marginTop: 12 }}>{nv(c.titulo)}</h1>
            <p className="lead" style={{ marginTop: 20 }}>{c.resumen}</p>
            <dl className="mo" style={{ marginTop: 28 }}>
              {[["Publica", nv(c.quien)], ["Facultad", f?.nombre ?? "Todas"], ["Cierre", c.cierre]].map(([k, v]) => <div key={k} style={{ display: "grid", gridTemplateColumns: "140px 1fr", borderTop: "1px solid var(--ink)", padding: "12px 0" }}><dt className="mut">{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <h2 className="sc" style={{ fontSize: 30, margin: "28px 0 12px" }}>Requisitos</h2>
            {c.requisitos.map((r) => <p key={r} style={{ borderTop: "1px solid var(--ink)", padding: "12px 0", fontSize: 16 }}>{r}</p>)}
          </div>
          <div id="aplicar">
            <h2 className="sa" style={{ fontSize: 48 }}>Aplicar</h2>
            <p className="lead" style={{ marginTop: 10 }}>Tu perfil de obra va con tu aplicación. Vinculación la pasa a quien publica.</p>
            <Formulario clave="um-aplicaciones" prefijo="APL" titulo="Aplicación enviada" gracias={`Recibimos tu aplicación a «${c.titulo}». La respuesta llega antes del ${c.cierre}.`} enviar="Enviar aplicación" color={f?.color} campos={[{ id: "nombre", label: "Nombre", requerido: true }, { id: "correo", label: "Correo", tipo: "email", requerido: true }, { id: "perfil", label: "Enlace a tu perfil de obra" }, { id: "nota", label: "Por qué te interesa", tipo: "textarea" }]} />
          </div>
        </section>
        <Siguiente pasos={[{ t: "Aplicar", h: "#aplicar" }, { t: "Mi perfil de obra", h: "/entrar?rol=egresado" }]} />
      </main>
      <Footer />
    </>
  );
}
