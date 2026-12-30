"use client";
import { useEffect, useRef, useState } from "react";
import { UM_PATH } from "@/lib/um";
import { nv } from "@/lib/texto";
import { EVENTOS, GRUPOS, SONIDOS, type Grupo } from "@/lib/sonidos";

const TRAZOS = [0, 2, 6, 8, 11, 16, 18]; // columna donde empieza cada trazo del UM
const COLOR: Record<string, string> = { PIG: "var(--pig)", MAT: "var(--mat)", LUZ: "var(--luz)", OND: "var(--ond)", COD: "var(--cod)" };
const APAGADO = "#2b2b33", MARGEN = 0.5; // la música en lazo lleva medio segundo de más a cada lado

function luces(id: string, t: number) {
  const on = new Set<number>();
  let color = id.startsWith("F_") ? id.slice(2) : "";
  for (const [cuando, e] of EVENTOS[id].ev) {
    if (Number(cuando) > t) break;
    if (typeof e === "string") color = e;
    else if (e === 7) on.clear();
    else if (e === 6) [0, 1, 2, 3, 4, 5].forEach((g) => on.add(g));
    else if (e < 0) on.delete(-e - 1);
    else on.add(e);
  }
  return { on: [...on].sort().join(""), color };
}

/** Lista para escuchar los sonidos de la universidad. El UM se enciende trazo por trazo mientras suenan. */
export default function Sonidos({ grupos, solo }: { grupos: Grupo[]; solo?: string }) {
  const [suena, setSuena] = useState("");
  const [luz, setLuz] = useState({ on: "012345", color: solo?.slice(2) ?? "" });
  const [fallo, setFallo] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const fuente = useRef<AudioBufferSourceNode | null>(null);
  const cuadro = useRef(0);
  const turno = useRef(0);
  const listos = useRef<Record<string, AudioBuffer>>({});

  function parar() {
    turno.current++;
    cancelAnimationFrame(cuadro.current);
    if (fuente.current) {
      fuente.current.onended = null;
      fuente.current.stop();
      fuente.current = null;
    }
    setSuena("");
    setLuz({ on: "012345", color: solo?.slice(2) ?? "" });
  }
  useEffect(() => () => {
    cancelAnimationFrame(cuadro.current);
    ctx.current?.close();
  }, []);

  async function tocar(cola: string[], enFila = false) {
    parar();
    const [id, ...resto] = cola, yo = turno.current;
    if (!id) return;
    setSuena(id);
    setFallo(false);
    try {
      const a = (ctx.current ??= new AudioContext());
      await a.resume();
      if (!listos.current[id]) {
        const r = await fetch(`/nfc/sonido/${id}.mp3`);
        if (!r.ok) throw new Error(String(r.status));
        listos.current[id] = await a.decodeAudioData(await r.arrayBuffer());
      }
      if (yo !== turno.current) return;
      const f = a.createBufferSource(), { dur } = EVENTOS[id], lazo = id.endsWith("agora"), t0 = a.currentTime + 0.05;
      f.buffer = listos.current[id];
      f.connect(a.destination);
      if (lazo) {
        f.loop = !enFila;
        f.loopStart = MARGEN;
        f.loopEnd = MARGEN + dur;
        f.start(t0, MARGEN);
        if (enFila) f.stop(t0 + dur);
      } else f.start(t0);
      f.onended = () => { fuente.current = null; void tocar(resto, enFila); };
      fuente.current = f;
      let antes = "";
      const paso = () => {
        const t = a.currentTime - t0, l = luces(id, lazo ? t % dur : t), clave = l.on + l.color;
        if (clave !== antes) { antes = clave; setLuz(l); }
        cuadro.current = requestAnimationFrame(paso);
      };
      paso();
    } catch {
      if (yo !== turno.current) return;
      parar();
      setFallo(true);
    }
  }

  const filas = SONIDOS.filter((s) => grupos.includes(s.grupo));
  const actual = SONIDOS.flatMap((s) => s.tomas.map((t) => ({ ...t, nombre: s.nombre }))).find((t) => t.id === suena);
  const boton = (id: string, texto: string, etiqueta: string) => (
    <button key={id} type="button" className="son-b" aria-pressed={suena === id} aria-label={`${suena === id ? "Parar" : "Escuchar"}: ${etiqueta}`} onClick={() => (suena === id ? parar() : void tocar([id]))}>
      {texto || (suena === id ? "Parar" : "Escuchar")}
    </button>
  );
  const todo = solo ? [solo] : filas.flatMap((s) => s.tomas.map((t) => t.id));

  return (
    <div className="son">
      <div className="son-um">
        <svg viewBox="80 80 720 360" role="img" aria-label="UM de la Universidad Matriz, se enciende mientras suena">
          <defs>{TRAZOS.slice(0, 6).map((c, g) => <clipPath key={c} id={`trazo${g}`}><rect x={80 + c * 40} y={80} width={(TRAZOS[g + 1] - c) * 40 + 0.5} height={360} /></clipPath>)}</defs>
          <path d={UM_PATH} fillRule="evenodd" fill={APAGADO} />
          {TRAZOS.slice(0, 6).map((c, g) => luz.on.includes(String(g)) && <path key={c} d={UM_PATH} fillRule="evenodd" clipPath={`url(#trazo${g})`} fill={COLOR[luz.color] ?? "var(--paper)"} />)}
        </svg>
        <div className="son-pie">
          <button type="button" className="btn btn-paper" onClick={() => (suena ? parar() : void tocar(todo, true))}>{suena ? "Parar" : todo.length > 1 ? "Escuchar todo" : "Escuchar"}</button>
          <p className="mo mut" aria-live="polite">{fallo ? "No se pudo cargar. Intenta otra vez." : actual ? actual.nombre + (actual.toma ? ` · ${actual.toma}` : "") : "Sube el volumen"}</p>
        </div>
      </div>
      {!solo && (
        <div>
          {GRUPOS.filter((g) => grupos.includes(g.id)).map((g) => (
            <section key={g.id} className="son-g" aria-label={g.titulo}>
              {grupos.length > 1 && <><h2 className="sa">{g.titulo}</h2><p className="lead">{nv(g.texto)}</p></>}
              <ul>
                {filas.filter((s) => s.grupo === g.id).map((s) => (
                  <li key={s.nombre}>
                    <div><h3>{s.nombre}</h3><p>{nv(s.uso)}</p></div>
                    <div className="son-t">{s.tomas.map((t) => boton(t.id, t.toma, s.nombre + (t.toma ? `, ${t.toma}` : "")))}</div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
