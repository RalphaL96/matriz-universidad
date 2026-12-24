"use client";
import CarnetRol from "@/components/CarnetRol";
import { DOCENTE } from "@/lib/portales";

export default function CarnetDocente() {
  return (
    <CarnetRol rol="Docente" nombre={DOCENTE.nombre} linea={DOCENTE.area} id={DOCENTE.id} facId={DOCENTE.fac} valido="Válido hasta 08/2028" acento="var(--ond)">
      <ul style={{ listStyle: "none", marginTop: 20 }}>
        {[["Salas de reuniones y tutorías", "PIG-214 y COD-813, abiertas de 7:00 a 21:00"], ["Préstamo de equipos", "Hasta 7 días para preparar clases"], ["Estacionamiento", "Sótano S1, sector norte"]].map(([t, d]) => (
          <li key={t} style={{ borderTop: "1px solid #ffffff26", padding: "11px 0" }}><span style={{ fontSize: 15, display: "block" }}>{t}</span><span className="mo" style={{ fontSize: 10, color: "#9a968f" }}>{d}</span></li>
        ))}
      </ul>
    </CarnetRol>
  );
}
