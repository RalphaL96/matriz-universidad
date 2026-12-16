"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import UM from "@/components/UM";
import Tecnica from "@/components/Tecnica";
import { fac, type FacId } from "@/lib/data";

// Carnet de docente o de egresado: el mismo carnet que el del alumno, con su rol y su color.
// El QR cambia cada 30 s para que una captura de pantalla no sirva.
export default function CarnetRol({ rol, nombre, linea, id, facId, valido, acento, children }: {
  rol: string; nombre: string; linea: string; id: string; facId: FacId; valido: string; acento: string; children?: React.ReactNode;
}) {
  const F = fac(facId)!;
  const [qr, setQr] = useState("");
  useEffect(() => {
    const gen = () => QRCode.toDataURL(`UM|${id}|${Math.floor(Date.now() / 30000)}`, { margin: 1, width: 360, color: { dark: "#0e0e13", light: "#ffffff" } }).then(setQr);
    gen(); const i = setInterval(gen, 30000); return () => clearInterval(i);
  }, [id]);
  const [nom, ...ape] = nombre.split(" ");
  return (
    <main className="dark" style={{ background: "var(--ink)", color: "#fff", minHeight: "100dvh", padding: "52px 20px 24px" }}>
      <section aria-label={`Carnet de ${rol.toLowerCase()}`} style={{ border: "1px solid #ffffff40", padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
          <UM width={64} color="#fff" />
          <span className="mo" style={{ fontSize: 10, textAlign: "right", color: "#c9c5be" }}><span style={{ display: "block", color: acento }}>{rol}</span>{valido}</span>
        </div>
        <p className="sc" style={{ fontSize: 30, lineHeight: 0.95, marginTop: 20 }}>{nom}<br />{ape.join(" ")}</p>
        <p className="mo" style={{ fontSize: 10.5, marginTop: 8, color: "#c9c5be" }}>{linea}<br />{id}</p>
        <div style={{ background: "#fff", width: 180, height: 180, margin: "20px auto 0", display: "grid", placeItems: "center" }}>
          {qr && <img src={qr} alt="Código QR del carnet" width={170} height={170} />}
        </div>
        <p className="mo" style={{ fontSize: 9.5, textAlign: "center", marginTop: 10, color: "#9a968f" }}>Torniquetes · préstamos · pagos · cambia cada 30 s</p>
        <p className="mo" style={{ fontSize: 10, marginTop: 16, color: F.color }}>{F.n} · {F.nombre}</p>
        <Tecnica tec={F.tec} color={F.color} cols={9} rows={2} seed={77} style={{ width: "100%", aspectRatio: "9/2", display: "block", marginTop: 8 }} />
      </section>
      {children}
    </main>
  );
}
