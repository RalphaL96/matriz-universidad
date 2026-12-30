import { Suspense } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Siguiente from "@/components/Siguiente";
import { nv } from "@/lib/texto";
import Sonidos from "./Sonidos";

export const metadata = { title: "Cómo suena", description: "Los timbres, los avisos, la campaña y las cinco voces de la Universidad Matriz." };

async function Interfaz({ searchParams }: PageProps<"/sonido">) {
  const { s } = await searchParams;
  return <Sonidos key={String(s)} inicial={typeof s === "string" ? s : ""} />;
}

// La única interfaz del sonido. El chip del manual (/nfc/sonido) y el de Onda (/nfc/onda) abren esta misma página.
export default function SonidoPage(props: PageProps<"/sonido">) {
  return (
    <>
      <Nav dark />
      <main id="main">
        <section className="dark wrap" style={{ paddingTop: 32, paddingBottom: 72 }}>
          <h1 className="sa" style={{ fontSize: "clamp(32px, 5vw, 72px)" }}>{nv("Cómo suena la matriz")}</h1>
          <p className="lead" style={{ maxWidth: 560, margin: "14px 0 12px" }}>{nv("Toca un sonido y mira cómo se enciende el UM.")}</p>
          <Suspense fallback={<div style={{ minHeight: "100dvh" }} />}><Interfaz {...props} /></Suspense>
        </section>
        <Siguiente de="sonido" />
      </main>
      <Footer />
    </>
  );
}
