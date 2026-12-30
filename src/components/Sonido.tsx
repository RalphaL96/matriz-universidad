"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { FacId } from "@/lib/data";
import { activar, activo, alCambiar, APP, callar, sonar, tocar, voz } from "@/lib/sonar";

/** Interruptor de los sonidos de la app. Al encenderlo se oye la notificación, para saber cómo suena. */
export function InterruptorSonido() {
  const si = useSyncExternalStore(alCambiar, activo, () => true);
  return (
    <button type="button" className="mo mut" role="switch" aria-checked={si} onClick={() => { activar(!si); if (!si) sonar(APP.aviso); }} style={{ fontSize: 11, minHeight: 44, padding: "0 4px" }}>Sonido {si ? "sí" : "no"}</button>
  );
}

/** Botón de la web para escuchar la voz de una facultad. */
export function Voz({ fac, nombre }: { fac: FacId; nombre: string }) {
  const [suena, setSuena] = useState(false);
  useEffect(() => callar, []);
  return (
    <button type="button" className="mo" aria-pressed={suena} style={{ border: "1px solid currentColor", padding: "0 16px", minHeight: 44 }}
      onClick={() => { if (suena) { callar(); setSuena(false); } else { setSuena(true); void tocar(voz(fac), () => setSuena(false)); } }}>
      {suena ? "Parar" : `Escuchar a ${nombre}`}
    </button>
  );
}
