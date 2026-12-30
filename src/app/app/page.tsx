"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import UM from "@/components/UM";
import Icon from "@/components/Icon";
import { InterruptorSonido } from "@/components/Sonido";
import { useLocal, ALUMNA, ENTRANTE, hhmm, type Reserva } from "@/lib/store";

type Momento = "Matriz" | "Prueba" | "Tiraje";
const FOCO: Record<Momento, { t: string; d: string; h: string }[]> = {
  Matriz: [
    { t: "Retira tu kit Matriz", d: "Ágora · muestra tu QR en recepción", h: "/app/carnet" },
    { t: "Inducción de seguridad", d: "Viernes 17 sep · 09:00 · nivel N1", h: "/app/taller" },
    { t: "Recorrido del edificio", d: "Sigue la línea de tu facultad", h: "/app/edificio" },
  ],
  Prueba: [
    { t: "Sube tu prueba de hoy", d: "Doce pliegos · van 14 pruebas", h: "/app/obra" },
    { t: "Renueva tu certificación de riso", d: "Vence en junio", h: "/app/taller" },
  ],
  Tiraje: [
    { t: "Marca el tiraje de tu proyecto", d: "Se publica en el Tiraje 2027", h: "/app/obra" },
    { t: "Inscríbete en la exposición de grado", d: "Hasta el 30 de mayo", h: "/app/obra" },
    { t: "Retira tu kit Tiraje", d: "15 de junio · Ágora", h: "/app/carnet" },
  ],
};

export default function Hoy() {
  const [mom, setMom] = useLocal<Momento>("um-momento", "Prueba");
  const [reservas] = useLocal<Reserva[]>("um-reservas", []);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i); }, []);
  // La próxima clase es a la próxima media hora + 25 min, para que la cuenta regresiva viva en el prototipo.
  const mins = now ? 25 - (now.getMinutes() % 25) : 25;
  const fecha = now ? now.toLocaleDateString("es-VE", { weekday: "long", day: "numeric", month: "short" }) : "";
  // Matriz es el momento de quien entra; Prueba y Tiraje, los de la alumna.
  const entra = mom === "Matriz";
  const quien = entra ? ENTRANTE : ALUMNA;
  const clase = entra ? { t: "Dibujo, color y taller común", sala: "PIG-103", prof: "J. Salcedo" } : { t: "Serigrafía II", sala: "PIG-101", prof: "C. Ledezma" };
  const hoy = entra ? [] : reservas.slice(0, 3);
  const dia = entra ? [["15:00", "Entrega del carnet", "Recepción · PB-04", "→"], ["18:00", "Mapping en el Ágora", "Caja Negra · entrada libre", "→"]] : [["16:30", "Cola de riso", "2 trabajos antes del tuyo", "2/4"], ["18:00", "Mapping en el Ágora", "Caja Negra · entrada libre", "→"]];
  return (
    <main style={{ padding: "52px 20px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/" aria-label="Ir a la web"><UM width={44} /></Link>
        <span style={{ display: "flex", alignItems: "center", gap: 14 }}><span className="mo mut" style={{ fontSize: 11 }}>{fecha}</span><InterruptorSonido /></span>
      </div>
      <h1 className="sa" style={{ fontSize: 40, marginTop: 24 }}>Hola, {quien.nombre.split(" ")[0]}</h1>
      <div role="tablist" aria-label="Momento del alumno" style={{ display: "flex", gap: 4, marginTop: 14 }}>
        {(["Matriz", "Prueba", "Tiraje"] as Momento[]).map((m) => (
          <button key={m} role="tab" aria-selected={mom === m} onClick={() => setMom(m)} className="mo"
            style={{ flex: 1, padding: "8px 0", fontSize: 10.5, borderTop: `3px solid ${mom === m ? "var(--pig)" : "#0e0e1333"}`, color: mom === m ? "var(--ink)" : "var(--mut)", textAlign: "left" }}>{m}</button>
        ))}
      </div>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 8 }}>{quien.carrera} · {quien.semestre}.º semestre</p>

      <section className="dark" style={{ marginTop: 20, padding: 16 }} aria-label="Próxima clase">
        <div className="mo mut" style={{ fontSize: 10.5, display: "flex", justifyContent: "space-between" }}><span>Próxima clase</span><span>10:30 – 12:30</span></div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}><span className="sa" style={{ fontSize: 72, color: "var(--pig)" }}>{mins}</span><span className="mo">min</span></div>
        <p className="sc" style={{ fontSize: 26, marginTop: 6 }}>{clase.t}</p>
        <div className="mo" style={{ fontSize: 10.5, color: "var(--sub-d)", marginTop: 8, display: "flex", justifyContent: "space-between" }}><span>Taller {clase.sala} · nivel N1</span><span>Prof. {clase.prof}</span></div>
        <Link href={`/app/ruta?a=${clase.sala}`} className="btn btn-paper" style={{ width: "100%", marginTop: 14 }}><span>Cómo llegar</span><span>→</span></Link>
      </section>

      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 22 }}>Para tu momento · {mom}</p>
      <div style={{ marginTop: 6 }}>
        {FOCO[mom].map((x) => (
          <Link key={x.t} href={x.h} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--ink)", padding: "11px 0" }}>
            <span><span style={{ fontSize: 15 }}>{x.t}</span><br /><span className="mo mut" style={{ fontSize: 9.5 }}>{x.d}</span></span><span className="mo">→</span>
          </Link>
        ))}
      </div>

      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 22 }}>Tu día</p>
      <div style={{ marginTop: 6 }}>
        {hoy.map((r) => (
          <Link key={r.id} href="/app/taller" style={{ display: "grid", gridTemplateColumns: "56px 1fr auto", alignItems: "center", borderTop: "1px solid var(--ink)", padding: "11px 0" }}>
            <span className="mo">{hhmm(r.desde)}</span>
            <span><span style={{ fontSize: 15 }}>{r.maquina}</span><br /><span className="mo mut" style={{ fontSize: 9.5 }}>{r.dia} · hasta {hhmm(r.hasta)}</span></span>
            <span className="mo" style={{ fontSize: 9.5, color: "var(--pig)" }}>Reserva</span>
          </Link>
        ))}
        {dia.map(([h, t, d, e]) => (
          <div key={t} style={{ display: "grid", gridTemplateColumns: "56px 1fr auto", alignItems: "center", borderTop: "1px solid var(--ink)", padding: "11px 0" }}>
            <span className="mo">{h}</span><span><span style={{ fontSize: 15 }}>{t}</span><br /><span className="mo mut" style={{ fontSize: 9.5 }}>{d}</span></span><span className="mo mut" style={{ fontSize: 9.5 }}>{e}</span>
          </div>
        ))}
        <div style={{ borderTop: "1px solid var(--ink)" }} />
        {!entra && hoy.length === 0 && <Link href="/app/taller" className="mo" style={{ display: "block", marginTop: 10, fontSize: 11 }}>No tienes reservas. Reservar una máquina →</Link>}
      </div>

      <div style={{ marginTop: 20, border: "1px solid var(--ink)", padding: 12, display: "flex", gap: 10 }}>
        <Icon code="IN-09" size={18} />
        <div><p className="mo mut" style={{ fontSize: 10 }}>Aviso del taller</p><p style={{ fontSize: 13.5, marginTop: 4 }}>La insoladora 2 está en mantenimiento hasta el viernes.</p></div>
      </div>
    </main>
  );
}
