"use client";
// Los sonidos de la app. Solo suena lo que tiene un resultado: nunca cada toque.
// El navegador exige un gesto antes del primer sonido, y todas estas acciones lo son.
import type { FacId } from "./data";

const CODIGO: Record<FacId, string> = { pigmento: "PIG", materia: "MAT", luz: "LUZ", onda: "OND", codigo: "COD" };

/** Qué suena en cada acción de la app. Los nombres son los archivos de public/nfc/sonido. */
export const APP = {
  /** Entrar a la app: la firma. */ entrar: "A_firma",
  /** Algo se envió o quedó guardado: dos notas de la U. */ aviso: "M_app",
  /** El lector acepta el carnet, el pago o el tótem. */ carnetSi: "M_carnet_si",
  /** El lector no lo acepta, por ejemplo por falta de saldo. */ carnetNo: "M_carnet_no",
} as const;
export const listo = (f: FacId) => `M_maquina_${CODIGO[f]}`;
export const entrega = (f: FacId) => `T_entrega_${CODIGO[f]}`;
export const voz = (f: FacId) => `F_${CODIGO[f]}`;

export const CLAVE = "um-sonido";
const CAMBIO = "um-sonido-cambio";
export function activo() {
  try { return localStorage.getItem(CLAVE) !== "no"; } catch { return true; }
}
export function activar(si: boolean) {
  try { localStorage.setItem(CLAVE, si ? "si" : "no"); } catch {}
  if (!si) callar();
  window.dispatchEvent(new Event(CAMBIO));
}
export function alCambiar(f: () => void) {
  window.addEventListener(CAMBIO, f);
  window.addEventListener("storage", f);
  return () => { window.removeEventListener(CAMBIO, f); window.removeEventListener("storage", f); };
}

let ctx: AudioContext | null = null;
let fuente: AudioBufferSourceNode | null = null;
let turno = 0;
const listos = new Map<string, AudioBuffer>();

export function callar() {
  turno++;
  if (fuente) { fuente.onended = null; fuente.stop(); fuente = null; }
}

/** Toca un sonido. Si algo falla, la app sigue igual: el mensaje en pantalla siempre dice lo mismo que el sonido. */
export async function tocar(id: string, alTerminar?: () => void) {
  callar();
  const yo = turno;
  try {
    ctx ??= new AudioContext();
    const a = ctx;
    await a.resume();
    let b = listos.get(id);
    if (!b) {
      const r = await fetch(`/nfc/sonido/${id}.mp3`);
      if (!r.ok) throw new Error(String(r.status));
      b = await a.decodeAudioData(await r.arrayBuffer());
      listos.set(id, b);
    }
    if (yo !== turno) return;
    const f = a.createBufferSource();
    f.buffer = b;
    f.connect(a.destination);
    f.onended = () => { fuente = null; alTerminar?.(); };
    f.start();
    fuente = f;
  } catch { alTerminar?.(); }
}

/** El sonido de una acción de la app: respeta el interruptor y vibra con el mismo ritmo. */
export function sonar(id: string) {
  if (!activo()) return;
  if (id === APP.aviso) navigator.vibrate?.([40, 147, 40]);
  if (id === APP.carnetNo) navigator.vibrate?.([60, 128, 60]);
  void tocar(id);
}
