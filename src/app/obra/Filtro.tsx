"use client";
import { useState } from "react";
import ObraCard from "@/components/ObraCard";
import { FACULTADES, type Obra } from "@/lib/data";
export default function Filtro({ obras }: { obras: Obra[] }) {
  const [f, setF] = useState<string>("todas");
  const list = f === "todas" ? obras : obras.filter((o) => o.facultad === f);
  return (
    <>
      <div role="group" aria-label="Filtrar por facultad" style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "36px 0 40px" }}>
        {[{ id: "todas", nombre: "Todas", color: "var(--ink)" }, ...FACULTADES].map((x) => (
          <button key={x.id} className="mo" aria-pressed={f === x.id} onClick={() => setF(x.id)}
            style={{ padding: "10px 14px", border: "1px solid var(--ink)", background: f === x.id ? "var(--ink)" : "transparent", color: f === x.id ? "#fff" : "var(--ink)", display: "flex", gap: 8, alignItems: "center" }}>
            {x.id !== "todas" && <span className="sq" style={{ background: x.color }} />}{x.nombre}
          </button>
        ))}
      </div>
      <div className="grid3" style={{ rowGap: 56 }}>{list.map((o) => <ObraCard key={o.slug} o={o} />)}</div>
      {list.length === 0 && <p className="lead">Esta facultad aún no publica proyectos en el Tiraje 2027.</p>}
    </>
  );
}
