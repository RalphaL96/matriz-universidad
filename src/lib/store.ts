"use client";
import { useEffect, useState, useCallback } from "react";

// Estado local de la app (prototipo): vive en localStorage del teléfono.
export function useLocal<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(key); if (raw) setV(JSON.parse(raw)); } catch {}
    setReady(true);
  }, [key]);
  const set = useCallback((nv: T | ((p: T) => T)) => {
    setV((prev) => {
      const next = typeof nv === "function" ? (nv as (p: T) => T)(prev) : nv;
      try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
      return next;
    });
  }, [key]);
  return [v, set, ready] as const;
}

export type Reserva = { id: string; maquina: string; dia: string; desde: number; hasta: number };
export type PruebaLocal = { n: number; fecha: string; img?: string; nota?: string };
export type Mov = { id: string; t: string; monto: number; fecha: string };

export const ALUMNA = { nombre: "Mariana Colmenares", carrera: "Gráfica y Estampa", facultad: "pigmento" as const, semestre: 8, ci: "V-•••• 4821", id: "UM-21-0417" };

/** Quien entra: la cara «Matriz» de la app es su primera semana. */
export const ENTRANTE = { nombre: "Andreína Rondón", carrera: "Gráfica y Estampa", facultad: "pigmento" as const, semestre: 1 };

export const hhmm = (slot: number) => {
  const m = 8 * 60 + slot * 30; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
