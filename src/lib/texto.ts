/** Sin viudas: une las dos últimas palabras de una frase de tres o más para que ninguna quede sola en la última línea. */
export const nv = (t: string) => (t.trim().split(/\s+/).length < 3 ? t : t.replace(/\s+(\S+)\s*$/, "\u00a0$1"));

/** Tamaño de un titular en Saira que nunca se sale del teléfono: baja según la pieza más larga que no puede partirse. */
export const tam = (t: string, min: number, vw: number, max: number) => {
  const largo = Math.max(...nv(t).split(" ").map((x) => x.length));
  return `clamp(min(${Math.min(10.2, 132 / largo).toFixed(1)}vw, ${min}px), ${vw}vw, ${max}px)`;
};
