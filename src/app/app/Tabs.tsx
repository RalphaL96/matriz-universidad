"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
const TABS = [["Hoy", "/app", "VU-06"], ["Taller", "/app/taller", "ES-10"], ["Obra", "/app/obra", "ES-13"], ["Edificio", "/app/edificio", "OR-12"], ["Carnet", "/app/carnet", "OR-14"]] as const;
// Cada cara de la app tiene sus cinco pestañas. El aspirante no tiene pestañas.
const DOCENTE = [["Hoy", "/app/docente", "ES-01"], ["Pruebas", "/app/docente/pruebas", "ES-13"], ["Talleres", "/app/docente/talleres", "ES-10"], ["Grupos", "/app/docente/grupos", "ES-16"], ["Carnet", "/app/docente/carnet", "OR-14"]] as const;
const EGRESADO = [["Perfil", "/app/egresado", "GO-09"], ["Encargos", "/app/egresado/encargos", "ES-17"], ["Convocatorias", "/app/egresado/convocatorias", "VU-07"], ["Taller", "/app/egresado/taller", "ES-10"], ["Carnet", "/app/egresado/carnet", "OR-14"]] as const;
const DARK = ["/app/obra", "/app/carnet", "/app/docente/carnet", "/app/egresado/carnet"];
const SIN_TABS = ["/app/postulacion"];
export default function Tabs() {
  const p = usePathname();
  const dark = DARK.some((d) => p.startsWith(d));
  if (SIN_TABS.some((d) => p.startsWith(d))) return null;
  const set = p.startsWith("/app/docente") ? DOCENTE : p.startsWith("/app/egresado") ? EGRESADO : TABS;
  const acento = p.startsWith("/app/docente") ? "var(--ond)" : p.startsWith("/app/egresado") ? "var(--cod)" : "var(--pig)";
  const raiz = set[0][1];
  return (
    <nav aria-label="Pestañas" style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, height: 84, display: "flex", padding: "10px 6px calc(env(safe-area-inset-bottom) + 6px)", background: dark ? "var(--ink)" : "var(--paper)", borderTop: `1px solid ${dark ? "#ffffff33" : "#0e0e1333"}`, zIndex: 30 }}>
      {set.map(([t, h, c]) => {
        const on = h === raiz ? p === raiz : p.startsWith(h);
        // El color de la cara va en la barra: sobre papel, el rosa y el verde no llegan a 4,5:1 como texto.
        const col = on ? (dark ? acento : "var(--ink)") : dark ? "var(--mut-d)" : "var(--mut)";
        return (
          <Link key={h} href={h} aria-current={on ? "page" : undefined} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, color: col }}>
            <Icon code={c} size={22} color={col} />
            <span className="mo" style={{ fontSize: 9.5, letterSpacing: ".04em" }}>{t}</span>
            <span style={{ width: 22, height: 3, background: on ? acento : "transparent" }} />
          </Link>
        );
      })}
    </nav>
  );
}
