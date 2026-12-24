import Link from "next/link";
import UM from "./UM";
import { PIE } from "@/lib/sitio";
import { nv } from "@/lib/texto";

// Pie (S01): un solo destino por enlace (hallazgo 5).
export default function Footer() {
  return (
    <footer className="dark wrap" style={{ paddingTop: 40, paddingBottom: 32 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 40, justifyContent: "space-between", alignItems: "flex-start" }}>
        <UM color="#fff" width={160} />
        <nav aria-label="Pie" className="mo" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 200px))", gap: 32, flex: 1, justifyContent: "end", color: "var(--mut-d)" }}>
          {PIE.map((col) => (
            <div key={col.t}>
              <p style={{ color: "#fff", marginBottom: 14 }}>{col.t}</p>
              <ul style={{ listStyle: "none", display: "grid", gap: 12 }}>
                {col.l.map(([t, h]) => <li key={h}><Link href={h}>{nv(t)}</Link></li>)}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <p className="mo" style={{ marginTop: 48, fontSize: 11, color: "var(--mut-d)" }}>Universidad Matriz · Caracas · 10.50° N 66.91° O · Proyecto de tesis, Instituto de Diseño de Caracas</p>
    </footer>
  );
}
