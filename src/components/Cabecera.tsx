import Momento from "./Momento";
import type { MomentoId } from "@/lib/momentos";
import { nv, tam } from "@/lib/texto";

// Cabecera común de página: migas, titular en Saira y entrada. Si se le da un momento,
// el titular queda dentro de su punto de anclaje.
export default function Cabecera({ migas, titulo, lead, dark = false, momento, children }: { migas: React.ReactNode; titulo: React.ReactNode; lead?: React.ReactNode; dark?: boolean; momento?: MomentoId; children?: React.ReactNode }) {
  const body = (
    <>
      <p className="mo mut">{migas}</p>
      <h1 className="sa" style={{ fontSize: typeof titulo === "string" ? tam(titulo, 48, 6, 88) : "clamp(min(10.2vw, 48px), 6vw, 88px)", marginTop: 12, maxWidth: 1100 }}>{typeof titulo === "string" ? nv(titulo) : titulo}</h1>
      {lead && <p className="lead" style={{ maxWidth: 620, marginTop: 20 }}>{typeof lead === "string" ? nv(lead) : lead}</p>}
      {children}
    </>
  );
  return (
    <section className={`wrap${dark ? " dark" : ""}`} style={{ paddingTop: 40, paddingBottom: 48 }}>
      {momento ? <Momento id={momento}>{body}</Momento> : body}
    </section>
  );
}
