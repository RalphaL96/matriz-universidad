"use client";
import { useEffect, useState } from "react";
import Formulario from "@/components/Formulario";
import { OBRAS } from "@/lib/data";
import { CAMINOS_ALIADO } from "@/lib/contenido";

// Lee ?camino= y ?obra= para llegar con la solicitud ya encaminada desde un perfil de obra o una convocatoria.
export default function Solicitud() {
  const [pre, setPre] = useState<{ camino: string; obra: string } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const o = OBRAS.find((x) => x.slug === q.get("obra"));
    const c = CAMINOS_ALIADO.find((x) => x.id === q.get("camino"));
    setPre({ camino: o ? "Buscar talento" : c?.t ?? "", obra: o ? `${o.titulo} · ${o.alumno}` : "" });
  }, []);
  if (!pre) return null;
  return (
    <Formulario key={pre.camino + pre.obra} dark clave="um-solicitudes" prefijo="VIN" titulo="Solicitud recibida" gracias="Vinculación responde en cinco días hábiles." enviar="Enviar a vinculación" campos={[
      { id: "camino", label: "Camino", tipo: "select", opciones: CAMINOS_ALIADO.map((c) => c.t), requerido: true, valor: pre.camino },
      { id: "empresa", label: "Empresa o institución", requerido: true },
      { id: "nombre", label: "Tu nombre", requerido: true },
      { id: "correo", label: "Correo", tipo: "email", requerido: true },
      { id: "obra", label: "Obra o autor de interés", valor: pre.obra },
      { id: "detalle", label: "Qué necesitas", tipo: "textarea", requerido: true },
    ]} />
  );
}
