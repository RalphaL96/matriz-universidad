"use client";
import { useEffect, useRef, useState } from "react";
import { UM_CELLS } from "@/lib/umcells";

const COLS = 18, FILAS = 9, PASO = 0.17;
// Pentatónica de la menor, de la fila de abajo a la de arriba.
const NOTAS = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];

export default function SonidoOnda() {
  const [col, setCol] = useState(-1);
  const [suena, setSuena] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const reloj = useRef<ReturnType<typeof setInterval> | null>(null);

  function parar() {
    if (reloj.current) clearInterval(reloj.current);
    reloj.current = null;
    ctx.current?.close();
    ctx.current = null;
    setSuena(false);
    setCol(-1);
  }
  useEffect(() => () => { if (reloj.current) clearInterval(reloj.current); ctx.current?.close(); }, []);

  function tocar() {
    const a = new AudioContext();
    ctx.current = a;
    setSuena(true);
    let paso = 0;
    const tic = () => {
      const c = paso++ % (COLS + 2);
      setCol(c);
      const filas = UM_CELLS.filter(([x]) => x === c).map(([, y]) => y);
      filas.forEach((y) => {
        const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
        o.type = "triangle";
        o.frequency.value = NOTAS[FILAS - 1 - y];
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.5 / (filas.length + 1), t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        o.connect(g).connect(a.destination);
        o.start(t);
        o.stop(t + 0.52);
      });
    };
    tic();
    reloj.current = setInterval(tic, PASO * 1000);
  }

  return (
    <div>
      <svg viewBox="0 0 18 9" role="img" aria-label="UM de la Universidad Matriz como partitura" style={{ display: "block", width: "100%", maxWidth: 900, maxHeight: "52dvh" }}>
        {UM_CELLS.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={1.01} height={1.01} fill={x === col ? "#fff" : "var(--ond)"} />)}
      </svg>
      <button type="button" className="btn" onClick={suena ? parar : tocar} style={{ marginTop: 28, background: "var(--ond)", color: "var(--ink)" }}>{suena ? "Parar" : "Escuchar"}</button>
    </div>
  );
}
