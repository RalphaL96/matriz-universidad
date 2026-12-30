"use client";
// Envoltorio de la pantalla: la escala para que quepa en cualquier ventana y, fuera del modo captura,
// muestra al lado un panel para simular la lectura del carnet (el prototipo no tiene lector real).
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Totem from "@/components/Totem";
import { APP, sonar } from "@/lib/sonar";
import { ALUMNOS, TOTEMS, ORDEN, sala } from "@/lib/mapa";

export default function Kiosco({ id }: { id: string }) {
  const q = useSearchParams();
  const captura = q.get("captura") === "1";
  const [k, setK] = useState(captura ? 1 : 0.4);
  useEffect(() => {
    if (captura) return;
    const f = () => setK(Math.min((window.innerHeight - 32) / 1920, (window.innerWidth - (window.innerWidth > 900 ? 380 : 36)) / 1080));
    f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f);
  }, [captura]);
  const tarjeta = (a: string) => { const bc = new BroadcastChannel("um-totem"); bc.postMessage({ alumno: a, totem: id }); bc.close(); sonar(APP.carnetSi); };
  if (captura) return <Totem id={id} captura inicial={{ alumno: q.get("alumno") ?? undefined, a: q.get("a") ?? undefined }} congelar={q.get("t") ? Number(q.get("t")) : undefined} />;
  return (
    <div style={{ minHeight: "100dvh", background: "#1c1c22", display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center", alignItems: "flex-start", padding: 16 }}>
      <div style={{ width: 1080 * k, height: 1920 * k, flex: "none" }}>
        <div style={{ transform: `scale(${k})`, transformOrigin: "0 0" }}><Totem id={id} /></div>
      </div>
      <aside className="dark" style={{ width: 330, maxWidth: "100%", padding: 20, color: "#fff" }} aria-label="Demostración">
        <p className="mo mut" style={{ fontSize: 10.5 }}>Demostración · simular lector</p>
        <p style={{ fontSize: 14, marginTop: 8, color: "#cfcbc4", lineHeight: 1.45 }}>En el edificio, el alumno acerca el QR de su carnet al lector bajo la pantalla. Aquí se simula con un clic, o desde la app abierta en este navegador (Carnet → Acercar al tótem).</p>
        <div style={{ marginTop: 14 }}>
          {ALUMNOS.map((a) => (
            <button key={a.id} onClick={() => tarjeta(a.id)} style={{ display: "flex", justifyContent: "space-between", width: "100%", borderTop: "1px solid #ffffff33", padding: "10px 0", textAlign: "left" }}>
              <span style={{ fontSize: 14 }}>{a.nombre}{a.accesible ? " · accesible" : ""}</span><span className="mo" style={{ fontSize: 10 }}>{a.sala} · {sala(a.sala)?.lv}</span>
            </button>
          ))}
        </div>
        <p className="mo mut" style={{ fontSize: 10.5, marginTop: 22 }}>Cambiar de tótem</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 4, marginTop: 8 }}>
          {ORDEN.flatMap((lv) => TOTEMS.filter((t) => t.lv === lv)).map((t) => (
            <Link key={t.id} href={`/totem/${t.id}`} className="mo" style={{ fontSize: 10.5, padding: "7px 8px", border: "1px solid #ffffff44", background: t.id === id ? "#fff" : "transparent", color: t.id === id ? "#0e0e13" : "#fff" }}>{t.lv} · núcleo {t.nucleo === "O" ? "oeste" : "este"}</Link>
          ))}
        </div>
      </aside>
    </div>
  );
}
