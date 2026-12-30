import Link from "next/link";
import UM from "@/components/UM";
import { InterruptorSonido } from "@/components/Sonido";

// Cabecera de las caras de la app que no son la de alumno.
export default function Rol({ rol, color, children }: { rol: string; color: string; children: React.ReactNode }) {
  return (
    <main style={{ padding: "52px 20px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/" aria-label="Ir a la web"><UM width={44} /></Link>
        <span style={{ display: "flex", alignItems: "center", gap: 14 }}><InterruptorSonido /><Link href="/entrar" className="mo mut" style={{ fontSize: 11 }}>Cambiar de rol</Link></span>
      </div>
      <p className="mo" style={{ marginTop: 24, fontSize: 11, display: "flex", gap: 8, alignItems: "center" }}><span className="sq" style={{ background: color }} />{rol}</p>
      {children}
    </main>
  );
}
