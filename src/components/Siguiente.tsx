import Link from "next/link";
import { SIGUIENTE, type Paso } from "@/lib/sitio";

// Bloque «Siguiente paso» al final de cada página (Parte II de la auditoría).
export default function Siguiente({ de, pasos, dark = false, titulo = "Siguiente paso", plano = false }: { de?: keyof typeof SIGUIENTE; pasos?: [Paso, Paso?]; dark?: boolean; titulo?: string; plano?: boolean }) {
  const [a, b] = pasos ?? SIGUIENTE[de!];
  return (
    <section className={`${plano ? "" : "wrap"}${dark ? " dark" : ""}`} aria-label={titulo} style={{ paddingTop: 40, paddingBottom: 56 }}>
      <div style={{ borderTop: `2px solid ${dark ? "#fff" : "var(--ink)"}`, paddingTop: 18, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
        <p className="mo mut">{titulo}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {b && <Link href={b.h} className="btn btn-line">{b.t}</Link>}
          <Link href={a.h} className={`btn ${dark ? "btn-paper" : "btn-ink"}`}><span>{a.t}</span><span>→</span></Link>
        </div>
      </div>
    </section>
  );
}
