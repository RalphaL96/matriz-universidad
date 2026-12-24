import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Roles from "./Roles";
import { TOMAS } from "@/lib/tomas";
export const metadata = { title: "Entrar" };

// Entrar (S19): una cuenta de por vida; la app abre con la cara que toca según el rol.
export default function Entrar() {
  return (
    <>
      <Nav dark />
      <main id="main" className="dark wrap" style={{ paddingTop: 40, paddingBottom: 80, minHeight: "70vh" }}>
        <p className="mo mut">Entrar a la app MATRIZ</p>
        <h1 className="sa" style={{ fontSize: "clamp(min(10.2vw, 48px), 6vw, 88px)", marginTop: 12 }}>Una cuenta, cuatro caras</h1>
        <div style={{ marginTop: 28, aspectRatio: "21/8", background: `url(${TOMAS.T50.src}) center/cover` }} role="img" aria-label={TOMAS.T50.alt} />
        <p className="lead" style={{ maxWidth: 600, marginTop: 16 }}>Postulas, estudias, enseñas o egresas con la misma cuenta. Elige con qué rol entras.</p>
        <Roles />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 24 }}>
          <Link href="/cuenta" className="btn btn-line" style={{ color: "var(--paper)", borderColor: "var(--paper)" }}><span>Mi cuenta: inscripción, pagos y constancias</span><span>→</span></Link>
          <Link href="/biblioteca/mi-biblioteca" className="btn btn-line" style={{ color: "var(--paper)", borderColor: "var(--paper)" }}><span>Mi biblioteca</span><span>→</span></Link>
        </div>
        <p className="mo mut" style={{ marginTop: 24, fontSize: 10.5 }}>Prototipo de tesis: el rol se guarda en este navegador, sin contraseña</p>
      </main>
      <Footer />
    </>
  );
}
