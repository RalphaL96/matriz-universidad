import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CHIPS } from "@/lib/nfc";
import { nv } from "@/lib/texto";
import Sonidos from "./Sonidos";

export function generateStaticParams() { return CHIPS.map((c) => ({ chip: c.id })); }
export async function generateMetadata({ params }: PageProps<"/nfc/[chip]">) {
  const { chip } = await params;
  return { title: CHIPS.find((c) => c.id === chip)?.titulo ?? "Chip", robots: { index: false } };
}

async function Contenido({ params }: { params: Promise<{ chip: string }> }) {
  const { chip } = await params;
  const c = CHIPS.find((x) => x.id === chip);
  if (!c) notFound();
  if (c.destino) redirect(c.destino);
  const lista = !!c.sonidos && !c.sonidos.solo; // en una lista larga el título va arriba, no al final
  const titulo = (
    <div>
      <h1 className="sa" style={{ fontSize: "clamp(32px, 5vw, 64px)" }}>{nv(c.titulo)}</h1>
      <p className="lead" style={{ maxWidth: 560, marginTop: 14 }}>{nv(c.texto)}</p>
    </div>
  );
  return (
    <main id="main" className="dark wrap" style={{ minHeight: "100dvh", paddingTop: 28, paddingBottom: 40, display: "flex", flexDirection: "column", gap: 28, justifyContent: "space-between" }}>
      <p className="mo mut">Manual de marca · {c.folio}</p>
      {lista && titulo}
      {c.video
        ? <video src={`/nfc/${c.id}.mp4`} poster={`/nfc/${c.id}.jpg`} width={c.video.ancho} height={c.video.alto} controls autoPlay={!c.video.conSonido} muted={!c.video.conSonido} loop={!c.video.conSonido} playsInline aria-label={c.titulo} style={{ display: "block", width: "100%", height: "auto", maxHeight: "66dvh", objectFit: "contain", objectPosition: "left" }} />
        : c.sonidos && <Sonidos grupos={c.sonidos.grupos} solo={c.sonidos.solo} />}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-between", alignItems: "end" }}>
        {!lista && titulo}
        <Link className="btn btn-paper" href={c.sigue.href}>{c.sigue.texto}<span aria-hidden="true">→</span></Link>
      </div>
    </main>
  );
}

export default function ChipPage({ params }: PageProps<"/nfc/[chip]">) {
  return <Suspense fallback={<div style={{ minHeight: "100dvh", background: "var(--ink)" }} />}><Contenido params={params} /></Suspense>;
}
