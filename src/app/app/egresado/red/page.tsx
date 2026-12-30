"use client";
import Link from "next/link";
import { useState } from "react";
import Rol from "../../Rol";
import Tecnica from "@/components/Tecnica";
import { FACULTADES, fac, type FacId } from "@/lib/data";
import { useLocal } from "@/lib/store";
import { APP, sonar } from "@/lib/sonar";

// Red de egresados: quién está haciendo qué, a quién escribirle, y la bolsa de trabajo entre egresados.
// Personas y estudios de ejemplo (prototipo de tesis).
type Egr = { id: string; nombre: string; carrera: string; fac: FacId; prom: number; hace: string; ciudad: string; disp: boolean };
const RED: Egr[] = [
  { id: "e1", nombre: "Andrés Pérez Lugo", carrera: "Escultura", fac: "materia", prom: 2027, hace: "Funde piezas para estudios de arquitectura", ciudad: "Caracas", disp: true },
  { id: "e2", nombre: "Valentina Rincón", carrera: "Audiovisual y Cine", fac: "luz", prom: 2027, hace: "Directora de foto en publicidad", ciudad: "Caracas", disp: false },
  { id: "e3", nombre: "Samuel Guédez", carrera: "Diseño Sonoro y Foley", fac: "onda", prom: 2027, hace: "Foley para series y videojuegos", ciudad: "Bogotá", disp: true },
  { id: "e4", nombre: "Isabel Contreras", carrera: "Arte Generativo", fac: "codigo", prom: 2027, hace: "Instalaciones de luz para festivales", ciudad: "Caracas", disp: true },
  { id: "e5", nombre: "Beatriz Larrazábal", carrera: "Ilustración", fac: "pigmento", prom: 2025, hace: "Ilustra libros infantiles", ciudad: "Mérida", disp: true },
  { id: "e6", nombre: "Diego Arocha", carrera: "Diseño Industrial", fac: "materia", prom: 2027, hace: "Mobiliario en serie corta", ciudad: "Valencia", disp: false },
  { id: "e7", nombre: "Camila Herrera", carrera: "Mapping y VJing", fac: "luz", prom: 2026, hace: "Visuales en vivo para conciertos", ciudad: "Caracas", disp: true },
];
const BOLSA = [
  { id: "b1", de: "Andrés Pérez Lugo", busca: "Ayudante de taller para una colada en bronce", cuando: "3 días · enero", fac: "materia" as FacId },
  { id: "b2", de: "Camila Herrera", busca: "Animador 2D para un concierto en el Teresa Carreño", cuando: "2 semanas · febrero", fac: "luz" as FacId },
  { id: "b3", de: "Samuel Guédez", busca: "Grabación de campo en mercados de Caracas", cuando: "fines de semana", fac: "onda" as FacId },
];

export default function Red() {
  const [vista, setVista] = useState<"red" | "bolsa">("red");
  const [filtro, setFiltro] = useState<FacId | "todas">("todas");
  const [escritos, setEscritos] = useLocal<string[]>("um-egr-red", []);
  const lista = RED.filter((e) => filtro === "todas" || e.fac === filtro);
  return (
    <Rol rol="Egresada · Red" color="var(--cod)">
      <h1 className="sa" style={{ fontSize: 40, marginTop: 8 }}>Red de&nbsp;egresados</h1>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 6 }}>1.240 egresados · 38 abiertos a encargos esta semana</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", marginTop: 16, border: "1px solid var(--ink)" }} role="tablist">
        {(["red", "bolsa"] as const).map((v) => <button key={v} role="tab" aria-selected={vista === v} onClick={() => setVista(v)} className="mo" style={{ padding: "10px 0", fontSize: 11, background: vista === v ? "var(--ink)" : "transparent", color: vista === v ? "var(--paper)" : "var(--ink)" }}>{v === "red" ? "Personas" : "Bolsa entre egresados"}</button>)}
      </div>

      {vista === "red" ? (<>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", marginTop: 14, paddingBottom: 4 }}>
          {(["todas", ...FACULTADES.map((f) => f.id)] as const).map((k) => {
            const f = k === "todas" ? null : fac(k);
            return <button key={k} onClick={() => setFiltro(k)} className="mo" style={{ fontSize: 10, padding: "6px 10px", whiteSpace: "nowrap", border: "1px solid var(--ink)", background: filtro === k ? (f?.color ?? "var(--ink)") : "transparent", color: filtro === k && !f ? "var(--paper)" : "var(--ink)" }}>{f?.nombre ?? "Todas"}</button>;
          })}
        </div>
        <div style={{ marginTop: 10 }}>
          {lista.map((e) => {
            const f = fac(e.fac)!;
            return (
              <div key={e.id} style={{ display: "grid", gridTemplateColumns: "44px 1fr auto", gap: 12, alignItems: "center", borderTop: "1px solid var(--ink)", padding: "12px 0" }}>
                <div className="dark" style={{ width: 44, height: 44, padding: 4 }}><Tecnica tec={f.tec} color={f.color} cols={3} rows={3} seed={Number(e.id.slice(1))} style={{ width: "100%", height: "100%" }} /></div>
                <div>
                  <p style={{ fontSize: 15 }}>{e.nombre}</p>
                  <p className="mo mut" style={{ fontSize: 9.5, marginTop: 2 }}>{e.carrera} · {e.prom} · {e.ciudad}</p>
                  <p style={{ fontSize: 13, marginTop: 4 }}>{e.hace}</p>
                </div>
                <button onClick={() => { if (escritos.includes(e.id)) return; setEscritos([...escritos, e.id]); sonar(APP.aviso); }} className="mo" style={{ fontSize: 10, borderBottom: "1px solid var(--ink)", alignSelf: "start", marginTop: 4 }}>{escritos.includes(e.id) ? "Escrito ✓" : "Escribir"}</button>
              </div>
            );
          })}
          <div style={{ borderTop: "1px solid var(--ink)" }} />
        </div>
      </>) : (<>
        <p style={{ fontSize: 14, marginTop: 16 }}>Encargos que los egresados se pasan entre sí. Los de empresas están en <Link href="/app/egresado/encargos" style={{ borderBottom: "1px solid var(--ink)" }}>Encargos</Link>.</p>
        <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
          {BOLSA.map((b) => {
            const f = fac(b.fac)!;
            return (
              <div key={b.id} style={{ background: "#fff", borderTop: `3px solid ${f.color}`, padding: 14 }}>
                <p className="mo mut" style={{ fontSize: 9.5 }}>{b.de} · {f.nombre}</p>
                <p className="sc" style={{ fontSize: 20, marginTop: 6 }}>{b.busca}</p>
                <p className="mo" style={{ fontSize: 10, marginTop: 6 }}>{b.cuando}</p>
                <button onClick={() => { if (escritos.includes(b.id)) return; setEscritos([...escritos, b.id]); sonar(APP.aviso); }} className="btn btn-ink" style={{ width: "100%", marginTop: 12 }}><span>{escritos.includes(b.id) ? "Te postulaste" : "Me interesa"}</span><span>{escritos.includes(b.id) ? "✓" : "→"}</span></button>
              </div>
            );
          })}
        </div>
      </>)}
    </Rol>
  );
}
