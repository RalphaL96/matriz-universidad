import Link from "next/link";
import UM from "./UM";
import { FACULTADES } from "@/lib/data";

const COLS: [string, string][][] = [
  FACULTADES.map((f) => [f.nombre, `/facultades/${f.id}`]),
  [["Admisión", "/admision"], ["Costos y becas", "/admision#costos"], ["Visita guiada", "/edificio#visita"], ["Llegar", "/edificio#llegar"], ["Egresados", "/obra"]],
  [["Tiraje anual", "/obra"], ["Archivo", "/obra"], ["Caja Negra", "/agenda"], ["Convocatorias", "/agenda"], ["Biblioteca", "/biblioteca"]],
  [["Manifiesto", "/universidad"], ["Método", "/universidad#metodo"], ["Autoridades", "/universidad#autoridades"], ["Contacto", "/universidad#contacto"], ["App MATRIZ", "/app"]],
];
export default function Footer() {
  return (
    <footer className="dark wrap" style={{ paddingTop: 40, paddingBottom: 32 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 40, justifyContent: "space-between" }}>
        <UM color="#fff" width={160} />
        <div className="mo" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(140px, 200px))", rowGap: 12, color: "var(--mut-d)" }}>
          {[0, 1, 2, 3, 4].flatMap((r) => COLS.map((c, i) => <Link key={`${r}-${i}`} href={c[r][1]}>{c[r][0]}</Link>))}
        </div>
      </div>
      <p className="mo" style={{ marginTop: 48, fontSize: 11, color: "var(--mut-d)" }}>Universidad Matriz · Caracas · 10.50° N 66.91° O · Proyecto de tesis, Instituto de Diseño de Caracas</p>
    </footer>
  );
}
