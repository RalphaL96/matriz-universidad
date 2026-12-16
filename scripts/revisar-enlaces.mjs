// Revisa la web en marcha (npm run build && npm start, luego: node scripts/revisar-enlaces.mjs).
// 1) recorre todos los enlaces internos desde la portada y avisa de los que dan error;
// 2) comprueba que el pie no repite destinos (hallazgo 5 de la auditoría).
const BASE = process.env.BASE ?? "http://localhost:3000";
const vistos = new Set(); const cola = ["/"]; const malos = [];
while (cola.length) {
  const p = cola.shift(); if (vistos.has(p)) continue; vistos.add(p);
  const r = await fetch(BASE + p); if (!r.ok) { malos.push(`${r.status} ${p}`); continue; }
  if (!(r.headers.get("content-type") ?? "").includes("html")) continue;
  const html = await r.text();
  for (const [, h] of html.matchAll(/href="(\/[^"#]*)/g)) {
    const u = h.split("?")[0].replace(/&amp;/g, "&");
    if (!u.startsWith("/_next") && !/\.(jpg|png|svg|ico|webmanifest)$/.test(u) && !vistos.has(u)) cola.push(u);
  }
  if (p === "/") {
    const pie = html.split("<footer")[1] ?? "";
    const destinos = [...pie.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    const rep = destinos.filter((d, i) => destinos.indexOf(d) !== i);
    console.log(rep.length ? `Pie: destinos repetidos ${rep.join(", ")}` : `Pie: ${destinos.length} enlaces, ninguno repetido`);
  }
}
console.log(`${vistos.size} páginas revisadas`);
console.log(malos.length ? `Con error:\n${malos.join("\n")}` : "Ningún enlace interno roto");
process.exit(malos.length ? 1 : 0);
