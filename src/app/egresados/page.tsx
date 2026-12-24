import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cabecera from "@/components/Cabecera";
import ObraCard from "@/components/ObraCard";
import Siguiente from "@/components/Siguiente";
import { OBRAS, OBRA_EGRESADA, fac } from "@/lib/data";
import { TITULAR } from "@/lib/cuenta";
import { CONVOCATORIAS, MENTORES } from "@/lib/contenido";
export const metadata = { title: "Egresados" };

// Egresados (S15): su obra, sus oportunidades y su comunidad (antes el menú lo mandaba a /obra).
export default function Egresados() {
  const obras = [OBRA_EGRESADA, ...OBRAS.filter((o) => o !== OBRA_EGRESADA && o.alumno !== TITULAR.nombre)].slice(0, 3);
  return (
    <>
      <Nav dark />
      <main id="main">
        <Cabecera dark migas="Información para / Egresados" titulo="Tu tiraje sigue circulando" lead="Tu perfil de obra es tu portafolio con la marca MATRIZ. Desde aquí lo compartes, postulas a convocatorias y vuelves a los talleres." momento="egresados-portada">
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 28 }}>
            <Link href="/entrar?rol=egresado" className="btn btn-paper"><span>Mi perfil de obra</span><span>→</span></Link>
            <Link href="/convocatorias" className="btn btn-line">Convocatorias</Link>
          </div>
        </Cabecera>
        <section className="wrap" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 16 }}>
            <h2 className="sc" style={{ fontSize: 36 }}>Convocatorias recientes</h2>
            <Link href="/convocatorias" className="mo" style={{ borderBottom: "1px solid var(--ink)", paddingBottom: 4 }}>Ver todas →</Link>
          </div>
          <div style={{ marginTop: 16 }}>
            {CONVOCATORIAS.slice(0, 3).map((c) => (
              <Link key={c.slug} href={`/convocatorias/${c.slug}`} className="fila fila-conv corta" style={{ borderTop: "1px solid var(--ink)", minHeight: 80 }}>
                <span className="mo mut" style={{ display: "flex", gap: 8, alignItems: "center" }}>{c.fac !== "todas" && <span className="sq" style={{ background: fac(c.fac)!.color }} />}{c.tipo}</span>
                <span className="sc" style={{ fontSize: 26 }}>{c.titulo}</span>
                <span className="mo">Cierra {c.cierre} →</span>
              </Link>
            ))}
            <div style={{ borderTop: "1px solid var(--ink)" }} />
          </div>
        </section>
        <section className="wrap cols2" style={{ paddingBottom: 56 }}>
          <div>
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Carnet de egresado y talleres</h2>
            <p className="lead">Tu carnet sigue activo: con él entras los sábados a los talleres de tu facultad y a la biblioteca. Las máquinas piden tu certificación vigente.</p>
          </div>
          <div>
            <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Programa de mentores</h2>
            {MENTORES.map((m) => <p key={m} style={{ borderTop: "1px solid var(--ink)", padding: "12px 0", fontSize: 16 }}>{m}</p>)}
          </div>
        </section>
        <section className="wrap" style={{ paddingBottom: 32 }}>
          <p className="mo mut">Obra de egresados</p>
          <div className="grid3" style={{ rowGap: 48, marginTop: 24 }}>{obras.map((o) => <ObraCard key={o.slug} o={o} />)}</div>
        </section>
        <Siguiente de="egresados" />
      </main>
      <Footer />
    </>
  );
}
