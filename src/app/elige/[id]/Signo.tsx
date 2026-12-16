"use client";
import { useEffect, useState } from "react";
import UMMolde from "@/components/UMMolde";
import { FACULTADES, type FacId } from "@/lib/data";

// El signo que la persona fue entintando con sus diez respuestas (?t=), y la mezcla de facultades (?m=).
// Primero se ve su prueba mezclada; luego el tiraje en la técnica de su matriz.
const POR_LETRA: Record<string, FacId> = { p: "pigmento", m: "materia", l: "luz", o: "onda", c: "codigo" };
export default function Signo({ fac }: { fac: FacId }) {
  const [tramos, setTramos] = useState<(FacId | null)[] | null>(null);
  const [mezcla, setMezcla] = useState<number[] | null>(null);
  const [tiraje, setTiraje] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = (q.get("t") ?? "").split("").map((c) => POR_LETRA[c] ?? null);
    const m = (q.get("m") ?? "").split(",").map(Number).filter((n) => !Number.isNaN(n));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTramos(t.length === 10 ? t : null);
    setMezcla(m.length === 5 ? m : null);
    const id = setTimeout(() => setTiraje(true), t.length === 10 ? 1600 : 0);
    return () => clearTimeout(id);
  }, []);
  return (
    <div>
      <UMMolde tramos={10} llenos={tramos ?? Array(10).fill(fac)} tiraje={tiraje ? fac : null} />
      {mezcla && (
        <div style={{ marginTop: 24 }}>
          <p className="mo mut" style={{ fontSize: 11 }}>Tu mezcla</p>
          <div style={{ display: "flex", height: 10, marginTop: 8 }}>
            {FACULTADES.map((f, k) => <span key={f.id} title={`${f.nombre} ${mezcla[k]} %`} style={{ width: `${mezcla[k]}%`, background: f.color }} />)}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", marginTop: 10 }}>
            {FACULTADES.map((f, k) => mezcla[k] > 0 && <span key={f.id} className="mo" style={{ fontSize: 11, color: f.id === fac ? f.color : "rgba(255,255,255,.6)" }}>{f.nombre} {mezcla[k]} %</span>)}
          </div>
        </div>
      )}
    </div>
  );
}
