import { UM_PATH } from "@/lib/um";

// Logo UM descargable para el kit de prensa: plano, sin degradado, con su área de reserva.
export function GET() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 40 800 440" width="1600" height="880"><title>Universidad Matriz</title><path d="${UM_PATH}" fill="#0e0e13" fill-rule="evenodd"/></svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Content-Disposition": 'attachment; filename="universidad-matriz-logo.svg"' } });
}
