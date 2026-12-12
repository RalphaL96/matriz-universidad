import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MATRIZ · Universidad Matriz",
    short_name: "MATRIZ",
    description: "Tu horario, tus talleres, tu obra y tu carnet.",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#eeebe5",
    theme_color: "#0e0e13",
    lang: "es",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
