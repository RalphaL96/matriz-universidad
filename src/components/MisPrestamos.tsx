"use client";
import { useState } from "react";
import { ALUMNA } from "@/lib/store";
import { COLOR, LIBROS, MODULOS } from "@/lib/biblioteca";
import { POLITICA, deAlumno, diasHasta, puedeRenovar, renovar, suspendido, useRegistro } from "@/lib/prestamos";
import { nv } from "@/lib/texto";

const dm = (f: string) => `${f.slice(8)}/${f.slice(5, 7)}`;

export default function MisPrestamos() {
  const [reg, setReg, listo] = useRegistro();
  const [msg, setMsg] = useState<[string, string]>(["", ""]);
  if (!listo) return <section aria-label="Mis préstamos" style={{ minHeight: 160 }} />;
  const mios = deAlumno(reg, ALUMNA.id);
  const sus = suspendido(reg, ALUMNA.id);
  const quedan = POLITICA.maximo - mios.length;
  return (
    <section aria-label="Mis préstamos" style={{ marginBottom: 28 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h2 className="sc" style={{ fontSize: 28 }}>Mis préstamos</h2>
        <p className="mo mut" style={{ fontSize: 10 }}>{mios.length} de {POLITICA.maximo}</p>
      </div>
      {sus && <p role="alert" className="mo" style={{ fontSize: 11, marginTop: 8, padding: 10, background: "var(--ink)", color: "#fff" }}>{sus}. Devuélvelo en el buzón para volver a pedir.</p>}
      <ul style={{ listStyle: "none", marginTop: 10, borderTop: "1px solid var(--ink)" }}>
        {mios.map((p) => {
          const b = LIBROS.find((x) => x.id === p.libro)!, sec = MODULOS[b.mod - 1].sec;
          const d = diasHasta(p.vence), total = Math.max(1, diasHasta(p.vence) - diasHasta(p.desde));
          const uso = Math.min(1, Math.max(0, (total - d) / total));
          const no = puedeRenovar(reg, p);
          const tono = d < 0 ? "var(--mat)" : d <= POLITICA.aviso ? "var(--ink)" : "var(--mut)";
          return (
            <li key={p.id} style={{ padding: "12px 0", borderBottom: "1px solid #0e0e1322" }}>
              <div style={{ display: "grid", gridTemplateColumns: "6px 1fr auto", gap: 12 }}>
                <span style={{ background: COLOR[sec] }} />
                <span><span style={{ fontSize: 15, fontWeight: 500 }}>{nv(b.titulo)}</span><br /><span className="mo mut" style={{ fontSize: 10 }}>Ejemplar {p.ej} · desde {dm(p.desde)}</span></span>
                <span className="mo" style={{ fontSize: 11, color: tono, textAlign: "right" }}>
                  {d < 0 ? `Vencido hace ${-d} ${d === -1 ? "día" : "días"}` : d === 0 ? "Vence hoy" : `Vence en ${d} ${d === 1 ? "día" : "días"}`}<br />
                  <span className="mut" style={{ fontSize: 10 }}>{dm(p.vence)}</span>
                </span>
              </div>
              <div aria-hidden style={{ height: 4, background: "#0e0e1318", marginTop: 10, marginLeft: 18 }}>
                <div style={{ height: 4, width: `${uso * 100}%`, background: d < 0 ? "var(--mat)" : COLOR[sec] }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, marginLeft: 18 }}>
                <span className="mo mut" style={{ fontSize: 10 }}>{no || (POLITICA.renovaciones - p.renov === 1 ? "Te queda 1 renovación" : `Te quedan ${POLITICA.renovaciones - p.renov} renovaciones`)}</span>
                <button className="mo" disabled={!!no} onClick={() => { const [n, t, ok] = renovar(reg, p.id); if (ok) setReg(n); setMsg([p.id, t]); }}
                  style={{ border: "1px solid currentColor", padding: "7px 10px", fontSize: 10.5, opacity: no ? 0.35 : 1 }}>Renovar 14 días</button>
              </div>
              {msg[0] === p.id && <p role="status" className="mo" style={{ fontSize: 10.5, marginTop: 6, marginLeft: 18 }}>{msg[1]}</p>}
            </li>
          );
        })}
        {!mios.length && <li style={{ padding: "14px 0", fontSize: 14, color: "var(--body)" }}>No tienes libros a tu nombre.</li>}
      </ul>
      <p style={{ fontSize: 13, color: "var(--body)", marginTop: 10 }}>
        Para llevarte un libro, pasa tu carnet y el libro por el quiosco de autopréstamo. {quedan > 0 ? `Puedes llevarte ${quedan} más.` : "Ya tienes el máximo."} Si cruzas el arco sin registrarlo, suena la alarma.
      </p>
    </section>
  );
}
