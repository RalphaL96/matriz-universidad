import { Suspense } from "react";
import Ruta from "./Ruta";
export const metadata = { title: "Cómo llegar" };
export default function RutaPage() {
  return <Suspense fallback={<main style={{ padding: "52px 20px" }} />}><Ruta /></Suspense>;
}
