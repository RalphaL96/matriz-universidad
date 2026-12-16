"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
const TABS = [["Hoy", "/app", "VU-06"], ["Taller", "/app/taller", "ES-10"], ["Obra", "/app/obra", "ES-13"], ["Edificio", "/app/edificio", "OR-12"], ["Carnet", "/app/carnet", "OR-14"]] as const;
const DARK = ["/app/obra", "/app/carnet"];
// Las caras de aspirante, docente y egresado no usan las pestañas del alumno.
const SIN_TABS = ["/app/postulacion", "/app/docente", "/app/egresado"];
export default function Tabs() {
  const p = usePathname();
  const dark = DARK.some((d) => p.startsWith(d));
  if (SIN_TABS.some((d) => p.startsWith(d))) return null;
  return (
    <nav aria-label="Pestañas" style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, height: 84, display: "flex", padding: "10px 6px calc(env(safe-area-inset-bottom) + 6px)", background: dark ? "var(--ink)" : "var(--paper)", borderTop: `1px solid ${dark ? "#ffffff33" : "#0e0e1333"}`, zIndex: 30 }}>
      {TABS.map(([t, h, c]) => {
        const on = h === "/app" ? p === "/app" : p.startsWith(h);
        const col = on ? "var(--pig)" : dark ? "#6f6b65" : "#9a968f";
        return (
          <Link key={h} href={h} aria-current={on ? "page" : undefined} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, color: col }}>
            <Icon code={c} size={22} color={col} />
            <span className="mo" style={{ fontSize: 9.5, letterSpacing: ".04em" }}>{t}</span>
            <span style={{ width: 22, height: 3, background: on ? "var(--pig)" : "transparent" }} />
          </Link>
        );
      })}
    </nav>
  );
}
