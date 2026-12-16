"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FACULTADES, type FacId } from "@/lib/data";
import { PREGUNTAS } from "@/lib/contenido";
import Momento from "@/components/Momento";
import Tecnica from "@/components/Tecnica";

export default function Quiz() {
  const r = useRouter();
  const [i, setI] = useState(0);
  const [resp, setResp] = useState<[FacId, string][]>([]);
  const q = PREGUNTAS[i];
  const elegir = (fac: FacId, car: string) => {
    const n = [...resp.slice(0, i), [fac, car] as [FacId, string]];
    if (i < PREGUNTAS.length - 1) { setResp(n); setI(i + 1); return; }
    const pf = new Map<FacId, number>(); n.forEach(([f], k) => pf.set(f, (pf.get(f) ?? 0) + 1 + k * 0.01));
    const top = [...pf.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const pc = new Map<string, number>(); n.filter(([f]) => f === top).forEach(([, c]) => pc.set(c, (pc.get(c) ?? 0) + 1));
    const facu = FACULTADES.find((x) => x.id === top)!;
    const cs = [...[...pc.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c), ...facu.carreras.map((c) => c.slug)].filter((c, k, a) => a.indexOf(c) === k).slice(0, 2);
    r.push(`/elige/${top}?c=${cs.join(",")}`);
  };
  const ultimo = resp[i - 1]?.[0];
  const color = FACULTADES.find((f) => f.id === ultimo)?.color ?? "#fff";
  return (
    <Momento id="elige-preguntas" style={{ marginTop: 24 }}>
      <div style={{ display: "flex", gap: 4 }} aria-hidden="true">{PREGUNTAS.map((_, k) => <span key={k} style={{ flex: 1, height: 3, background: k <= i ? color : "rgba(255,255,255,.2)" }} />)}</div>
      <p className="mo mut" style={{ marginTop: 16 }}>Pregunta {i + 1} de {PREGUNTAS.length}</p>
      <h1 className="sa" style={{ fontSize: "clamp(40px, 5.4vw, 80px)", marginTop: 12, maxWidth: 1000 }} aria-live="polite">{q.p}</h1>
      <ul style={{ listStyle: "none", marginTop: 40, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        {q.o.map(([t, fac, car], k) => {
          const f = FACULTADES.find((x) => x.id === fac)!;
          return (
            <li key={t}>
              <button onClick={() => elegir(fac, car)} style={{ width: "100%", textAlign: "left", borderTop: "1px solid rgba(255,255,255,.35)", paddingTop: 14 }}>
                <Tecnica tec={f.tec} color={f.color} cols={8} rows={3} seed={i * 5 + k} style={{ width: "100%", aspectRatio: "8/3", display: "block" }} />
                <span className="sc" style={{ fontSize: 26, display: "block", marginTop: 12 }}>{t}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {i > 0 && <button className="mo mut" style={{ marginTop: 32 }} onClick={() => setI(i - 1)}>← Pregunta anterior</button>}
    </Momento>
  );
}
