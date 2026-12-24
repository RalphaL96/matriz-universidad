import Link from "next/link";
import { notFound } from "next/navigation";
import UM from "@/components/UM";
import Imprimir, { QR } from "./Imprimir";
import { LAPSOS, TITULAR as ALUMNA, constancia } from "@/lib/cuenta";
import { nv } from "@/lib/texto";

// Constancia imprimible con código de verificación. Papel, tinta y el UM plano en su zona fija.
export function generateStaticParams() { return [{ tipo: "estudio" }, { tipo: "inscripcion" }]; }
export async function generateMetadata({ params }: PageProps<"/cuenta/constancia/[tipo]">) { return { title: constancia((await params).tipo)?.nombre ?? "Constancia" }; }

export default async function Constancia({ params }: PageProps<"/cuenta/constancia/[tipo]">) {
  const { tipo } = await params;
  const k = constancia(tipo);
  if (!k || (tipo !== "estudio" && tipo !== "inscripcion")) notFound();
  const lapso = LAPSOS.find((l) => l.estado === "en curso")!;
  const codigo = `UM-${tipo === "estudio" ? "CE" : "CI"}-2026-0417`;
  return (
    <main style={{ background: "#d8d4cc", minHeight: "100vh", padding: "32px 16px" }}>
      <div className="no-print" style={{ maxWidth: 794, margin: "0 auto 16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <Link href="/cuenta?s=constancias" className="mo" style={{ fontSize: 11 }}>← Mi cuenta</Link>
        <Imprimir />
      </div>
      <article style={{ maxWidth: 794, margin: "0 auto", background: "#fff", padding: "clamp(28px, 8vw, 64px) clamp(20px, 9vw, 72px)", aspectRatio: "210 / 297", display: "flex", flexDirection: "column" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid var(--ink)", paddingBottom: 20 }}>
          <UM width={96} />
          <p className="mo" style={{ fontSize: 10, textAlign: "right", lineHeight: 1.6 }}>Universidad Matriz<br />Control de Estudios<br />Caracas, Venezuela</p>
        </header>
        <p className="mo mut" style={{ fontSize: 10.5, marginTop: 40 }}>{codigo}</p>
        <h1 className="sa" style={{ fontSize: "clamp(32px, 9vw, 44px)", marginTop: 8 }}>{nv(k.nombre)}</h1>
        <p style={{ fontSize: 16, lineHeight: 1.65, marginTop: 28, maxWidth: 560 }}>
          Control de Estudios de la Universidad Matriz hace constar que <b>{ALUMNA.nombre}</b>, carnet {ALUMNA.id}, {tipo === "estudio"
            ? <>es estudiante regular de la carrera de {ALUMNA.carrera}, facultad Pigmento, y cursa el {ALUMNA.semestre - 1}.º semestre en el lapso {lapso.nombre}.</>
            : <>está inscrita en el lapso {lapso.nombre} de la carrera de {ALUMNA.carrera} en las materias que siguen.</>}
        </p>
        {tipo === "inscripcion" && (
          <table className="mo" style={{ fontSize: 10.5, marginTop: 20, borderCollapse: "collapse", width: "100%" }}>
            <tbody>{lapso.materias.map((m) => (
              <tr key={m.cod} style={{ borderTop: "1px solid var(--ink)" }}><td style={{ padding: "8px 0" }}>{m.cod}</td><td style={{ textTransform: "none", letterSpacing: 0, fontFamily: "Geist", fontSize: 13 }}>{m.nombre}</td><td>{m.uc} UC</td><td>Secc. {m.secciones[0].s}</td></tr>
            ))}</tbody>
          </table>
        )}
        <p style={{ fontSize: 16, lineHeight: 1.65, marginTop: 20 }}>Se expide a petición de la parte interesada el 18 de diciembre de 2026.</p>
        <footer style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, borderTop: "1px solid var(--ink)", paddingTop: 20 }}>
          <div>
            <p className="mo" style={{ fontSize: 10.5 }}>Firma electrónica · Control de Estudios</p>
            <p className="mo mut" style={{ fontSize: 9.5, marginTop: 6, maxWidth: 360 }}>Verifica su validez escaneando el código o en matriz.edu.ve/verificar. Documento de ejemplo del prototipo de tesis.</p>
          </div>
          <QR codigo={codigo} />
        </footer>
      </article>
    </main>
  );
}
