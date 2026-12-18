"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
export default function Imprimir() {
  return <button className="btn btn-ink" onClick={() => window.print()}><span>Descargar en PDF</span><span>↓</span></button>;
}
export function QR({ codigo }: { codigo: string }) {
  const [qr, setQr] = useState("");
  useEffect(() => { QRCode.toDataURL(`https://matriz.edu.ve/verificar/${codigo}`, { margin: 1, width: 220, color: { dark: "#0e0e13", light: "#ffffff" } }).then(setQr); }, [codigo]);
  // eslint-disable-next-line @next/next/no-img-element
  return qr ? <img src={qr} alt={`Código QR de verificación ${codigo}`} width={110} height={110} /> : <span style={{ width: 110, height: 110, display: "block" }} />;
}
