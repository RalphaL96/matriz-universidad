import { Suspense } from "react";
import { TOTEMS } from "@/lib/mapa";
import Kiosco from "./Kiosco";
export function generateStaticParams() { return TOTEMS.map((t) => ({ id: t.id })); }
export async function generateMetadata({ params }: PageProps<"/totem/[id]">) { return { title: `Tótem ${(await params).id}`, robots: { index: false } }; }
async function Pantalla({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Kiosco id={id} />;
}
export default function TotemPage({ params }: PageProps<"/totem/[id]">) {
  return <Suspense fallback={<div style={{ minHeight: "100dvh", background: "#1c1c22" }} />}><Pantalla params={params} /></Suspense>;
}
