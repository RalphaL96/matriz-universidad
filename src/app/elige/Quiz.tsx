"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FACULTADES, type FacId } from "@/lib/data";
import { PREGUNTAS_10, CARRERA_RASGOS, type Opcion, type Rasgo } from "@/lib/elige";
import Momento from "@/components/Momento";
import Tecnica from "@/components/Tecnica";
import UMMolde from "@/components/UMMolde";

type Resp = { sel?: number[]; v?: number };
const Q = PREGUNTAS_10;
const IDS = FACULTADES.map((f) => f.id);

// Lo que suma una respuesta: facultades y rasgos, con su peso.
function suma(i: number, r: Resp | undefined) {
  const q = Q[i];
  const f: Partial<Record<FacId, number>> = {};
  const rs: Partial<Record<Rasgo, number>> = {};
  const add = (o: Opcion, w: number) => {
    for (const [k, v] of Object.entries(o.f)) f[k as FacId] = (f[k as FacId] ?? 0) + (v ?? 0) * w;
    for (const k of o.r ?? []) rs[k] = (rs[k] ?? 0) + w;
  };
  if (!r) return { f, rs };
  if (q.tipo === "escala") { const v = r.v ?? 50; add(q.izq, (100 - v) / 100); add(q.der, v / 100); }
  else (r.sel ?? []).forEach((k) => add(q.o[k], q.tipo === "dos" ? 0.75 : 1));
  return { f, rs };
}
const mejor = (f: Partial<Record<FacId, number>>) => {
  const e = Object.entries(f).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0));
  return e.length ? (e[0][0] as FacId) : null;
};

export default function Quiz() {
  const router = useRouter();
  const [i, setI] = useState(0);
  const [resp, setResp] = useState<(Resp | undefined)[]>(Array(Q.length).fill(undefined));
  const [tiraje, setTiraje] = useState<FacId | null>(null);
  const q = Q[i];
  const r = resp[i];
  const llenos = resp.map((x, k) => (x ? mejor(suma(k, x).f) : null));
  const listo = !!r && (q.tipo !== "dos" || (r.sel?.length ?? 0) > 0);

  const poner = (n: Resp, avanzar: boolean) => {
    const c = [...resp]; c[i] = n; setResp(c);
    if (avanzar) setTimeout(() => siguiente(c), 260);
  };
  const siguiente = (c = resp) => {
    if (i < Q.length - 1) { setI(i + 1); return; }
    // Total: facultades y rasgos de las diez respuestas.
    const F: Record<string, number> = {}; const R: Record<string, number> = {};
    c.forEach((x, k) => { const s = suma(k, x); for (const [a, b] of Object.entries(s.f)) F[a] = (F[a] ?? 0) + (b ?? 0); for (const [a, b] of Object.entries(s.rs)) R[a] = (R[a] ?? 0) + (b ?? 0); });
    const top = IDS.slice().sort((a, b) => (F[b] ?? 0) - (F[a] ?? 0))[0];
    const fa = FACULTADES.find((x) => x.id === top)!;
    const cs = fa.carreras
      .map((ca) => ({ s: ca.slug, p: (CARRERA_RASGOS[ca.slug]?.r ?? []).reduce((acc, z) => acc + (R[z] ?? 0), 0) }))
      .sort((a, b) => b.p - a.p).slice(0, 2).map((x) => x.s);
    const total = IDS.reduce((a, b) => a + (F[b] ?? 0), 0) || 1;
    const mezcla = IDS.map((id) => Math.round(((F[id] ?? 0) / total) * 100)).join(",");
    const tramos = c.map((x, k) => (x ? (mejor(suma(k, x).f) ?? "pigmento")[0] : "p")).join("");
    try { localStorage.setItem("um-elige", JSON.stringify({ top, cs, mezcla, tramos })); } catch {}
    setTiraje(top);
    setTimeout(() => router.push(`/elige/${top}?c=${cs.join(",")}&m=${mezcla}&t=${tramos}`), 1700);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (tiraje || q.tipo === "escala") return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.o.length) {
        if (q.tipo === "dos") { const s = r?.sel ?? []; poner({ sel: s.includes(n - 1) ? s.filter((z) => z !== n - 1) : [...s, n - 1].slice(-2) }, false); }
        else poner({ sel: [n - 1] }, true);
      }
      if (e.key === "Enter" && listo) siguiente();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const hecho = llenos.filter(Boolean).length;
  return (
    <Momento id="elige-preguntas" style={{ marginTop: 24 }}>
      <div className="elige">
        <div className="elige-q">
          <p className="mo mut">Pregunta {String(i + 1).padStart(2, "0")} de {Q.length}</p>
          <h1 key={`h${i}`} className="sa elige-entra hang" style={{ fontSize: "clamp(32px, 4.2vw, 60px)", marginTop: 12, lineHeight: 1.02 }} aria-live="polite">{q.p.startsWith("¿") ? <><span className="q">¿</span>{q.p.slice(1)}</> : q.p}</h1>
          {q.ayuda && <p className="lead mut" style={{ marginTop: 14 }}>{q.ayuda}</p>}

          <div key={`o${i}`} className="elige-entra" style={{ marginTop: 32 }}>
            {(q.tipo === "una" || q.tipo === "dos") && (
              <ul className="elige-ops">
                {q.o.map((o, k) => {
                  const on = r?.sel?.includes(k);
                  return (
                    <li key={o.t}>
                      <button aria-pressed={on} className={`elige-op${on ? " on" : ""}`}
                        onClick={() => {
                          if (q.tipo === "dos") { const s = r?.sel ?? []; poner({ sel: s.includes(k) ? s.filter((z) => z !== k) : [...s, k].slice(-2) }, false); }
                          else poner({ sel: [k] }, true);
                        }}>
                        <span className="mo mut" style={{ fontSize: 11 }}>{k + 1}</span>
                        <span>
                          <span style={{ display: "block", fontSize: 19, lineHeight: 1.25 }}>{o.t}</span>
                          {o.d && <span className="mut" style={{ display: "block", fontSize: 14, marginTop: 4 }}>{o.d}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {q.tipo === "escala" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 24 }}>
                  <span><span className="sc" style={{ fontSize: 26, display: "block" }}>{q.izq.t}</span><span className="mut" style={{ fontSize: 14 }}>{q.izq.d}</span></span>
                  <span style={{ textAlign: "right" }}><span className="sc" style={{ fontSize: 26, display: "block" }}>{q.der.t}</span><span className="mut" style={{ fontSize: 14 }}>{q.der.d}</span></span>
                </div>
                <input type="range" min={0} max={100} step={5} value={r?.v ?? 50} aria-label={q.p} className="elige-escala"
                  onChange={(e) => poner({ v: Number(e.target.value) }, false)} />
                <p className="mo mut" style={{ fontSize: 11, marginTop: 10 }}>{(r?.v ?? 50) < 35 ? "Más a mano" : (r?.v ?? 50) > 65 ? "Más con máquinas" : "Un poco de las dos"}</p>
              </div>
            )}
            {q.tipo === "textura" && (
              <ul className="elige-tex">
                {q.o.map((o, k) => {
                  const F = FACULTADES[k];
                  const on = r?.sel?.includes(k);
                  return (
                    <li key={o.t}>
                      <button aria-pressed={on} className={`elige-op tex${on ? " on" : ""}`} onClick={() => poner({ sel: [k] }, true)}>
                        <Tecnica tec={F.tec} color={F.color} cols={4} rows={4} seed={k + 40} style={{ width: "100%", aspectRatio: "1", display: "block" }} />
                        <span style={{ display: "block", fontSize: 17, marginTop: 10 }}>{o.t}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 32, flexWrap: "wrap" }}>
            {i > 0 && !tiraje && <button className="btn btn-line" onClick={() => setI(i - 1)}>← Anterior</button>}
            {(q.tipo === "dos" || q.tipo === "escala" || (r && i < Q.length - 1)) && !tiraje && (
              <button className="btn btn-paper" disabled={q.tipo === "dos" ? !listo : false}
                onClick={() => { if (q.tipo === "escala" && !r) { const c = [...resp]; c[i] = { v: 50 }; setResp(c); siguiente(c); } else siguiente(); }}>
                {i === Q.length - 1 ? "Ver mi matriz →" : "Siguiente →"}
              </button>
            )}
            <span className="mo mut" style={{ fontSize: 11 }}>{q.tipo === "escala" ? "" : "Puedes responder con las teclas 1 a " + q.o.length}</span>
          </div>
        </div>

        <aside className="elige-um" aria-label="Tu signo se va completando">
          <UMMolde tramos={Q.length} llenos={llenos} activo={tiraje ? undefined : i} tiraje={tiraje} />
          <div style={{ display: "flex", gap: 4, marginTop: 20 }} aria-hidden="true">
            {llenos.map((f, k) => <span key={k} style={{ flex: 1, height: 3, background: f ? FACULTADES.find((z) => z.id === f)!.color : k === i ? "#fff" : "rgba(255,255,255,.2)", transition: "background .3s" }} />)}
          </div>
          <p className="mo mut" style={{ fontSize: 11, marginTop: 12 }}>
            {tiraje ? "Tiraje: tu matriz se imprime completa" : hecho === 0 ? "Cada respuesta entinta una parte del signo" : `${hecho} de ${Q.length} partes entintadas`}
          </p>
        </aside>
      </div>
    </Momento>
  );
}
