import Link from "next/link";
import { COSTOS } from "@/lib/contenido";
import type { FacId } from "@/lib/data";

// Bloque «Costos en resumen» que viaja a Carrera, Admisión y Familias.
export default function CostosResumen({ fac }: { fac?: FacId }) {
  const vals = Object.values(COSTOS.semestre);
  const sem = fac ? `${COSTOS.semestre[fac]} ${COSTOS.moneda}` : `${Math.min(...vals)} a ${Math.max(...vals)} ${COSTOS.moneda}`;
  return (
    <div>
      <h2 className="sc" style={{ fontSize: 34, marginBottom: 16 }}>Costos en resumen</h2>
      <dl className="mo">
        {[["Inscripción", `${COSTOS.inscripcion} ${COSTOS.moneda}`], ["Semestre", sem], ["Cuotas", `Hasta ${COSTOS.cuotas} por semestre`], ["Becas", "Por mérito y por necesidad"]].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 16, borderTop: "1px solid currentColor", padding: "12px 0" }}><dt className="mut">{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <p className="mo mut" style={{ fontSize: 10.5, borderTop: "1px solid currentColor", paddingTop: 10 }}>{COSTOS.nota}</p>
      <Link href="/admision/costos" className="btn btn-line" style={{ marginTop: 16 }}>Costos y becas →</Link>
    </div>
  );
}
