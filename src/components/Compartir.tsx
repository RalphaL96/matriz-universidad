"use client";
import { useState } from "react";

// Compartir la dirección de la página (perfil de obra, resultado de Elige tu matriz, Costos y becas).
export default function Compartir({ titulo, className = "btn btn-line", texto = "Compartir" }: { titulo: string; className?: string; texto?: string }) {
  const [ok, setOk] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: titulo, url });
      else { await navigator.clipboard.writeText(url); setOk(true); setTimeout(() => setOk(false), 2400); }
    } catch {}
  };
  return <button type="button" className={className} onClick={share} aria-live="polite">{ok ? "Enlace copiado" : texto}</button>;
}
