"use client";
import CarnetRol from "@/components/CarnetRol";
import { EGRESADA, BENEFICIOS_EGRESADO } from "@/lib/portales";

export default function CarnetEgresado() {
  return (
    <CarnetRol rol="Egresada" nombre={EGRESADA.nombre} linea={`${EGRESADA.carrera} · Promoción ${EGRESADA.promocion}`} id={EGRESADA.id} facId={EGRESADA.fac} valido="Vigente de por vida" acento="var(--cod)">
      <p className="mo" style={{ fontSize: 10.5, marginTop: 22, color: "#9a968f" }}>Tu carnet de egresada te da</p>
      <ul style={{ listStyle: "none", marginTop: 6 }}>
        {BENEFICIOS_EGRESADO.map(([t, d]) => (
          <li key={t} style={{ borderTop: "1px solid #ffffff26", padding: "11px 0" }}><span style={{ fontSize: 15, display: "block" }}>{t}</span><span className="mo" style={{ fontSize: 10, color: "#9a968f" }}>{d}</span></li>
        ))}
      </ul>
    </CarnetRol>
  );
}
