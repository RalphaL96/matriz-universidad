// Biblioteca PB-01 · catálogo de prueba y trazado de la estantería (mismos datos que el modelo de Blender, bib_datos.py).
// Coordenadas en metros: x oeste→este, y sur→norte. Ubicación de un libro = módulo · cara · vano · balda.
export type Sec = "PIG" | "MAT" | "LUZ" | "OND" | "COD" | "GEN";
export const COLOR: Record<Sec, string> = { PIG: "#F644B9", MAT: "#F45340", LUZ: "#FCDE3D", OND: "#4490FE", COD: "#49DE78", GEN: "#CFC9BF" };
export const NOMBRE: Record<Sec, string> = { PIG: "Pigmento", MAT: "Materia", LUZ: "Luz", OND: "Onda", COD: "Código", GEN: "General" };

export const LIB = { x0: 57.6, y0: 43.2, x1: 105.12, y1: 77.76 };
export const PUERTA = { x: 105.07, y: 60.43 };
export const EJE_Y = 60.2;
const RUN_O: [number, number] = [74.4, 81.6], RUN_E: [number, number] = [84.0, 91.2];
const FILAS_S = [48.6, 50.4, 52.2, 54.0, 55.8];
const UNI: [[number, number], number][] = [
  ...[68.1, 66.3, 64.5, 62.7].map((y) => [RUN_E, y] as [[number, number], number]),
  ...[...FILAS_S].reverse().map((y) => [RUN_E, y] as [[number, number], number]),
  ...FILAS_S.map((y) => [RUN_O, y] as [[number, number], number]),
  [RUN_O, 62.7],
];
const SEC: [Sec, string, string][] = [
  ["COD", "000 — 003", "Computación e información"], ["COD", "004 — 006", "Programación, datos y redes"],
  ["GEN", "100 — 499", "Filosofía, sociedad y lenguas"], ["GEN", "500 — 699", "Ciencia y técnica"],
  ["GEN", "700 — 729", "Teoría, historia del arte y arquitectura"],
  ["MAT", "730 — 735", "Escultura, cerámica y metal"], ["MAT", "736 — 739", "Orfebrería y objeto"],
  ["PIG", "740 — 741", "Dibujo e ilustración"], ["PIG", "741.6 — 745", "Diseño gráfico y tipografía"], ["PIG", "750 — 769", "Pintura y grabado"],
  ["LUZ", "770 — 775", "Fotografía"], ["LUZ", "776 — 779", "Fotografía digital y archivo"], ["LUZ", "791", "Cine, video y animación"],
  ["OND", "780 — 784", "Música y teoría"], ["OND", "785 — 789", "Sonido, instrumentos y producción"],
];
export type Modulo = { n: number; x0: number; x1: number; y: number; sec: Sec; rango: string; tema: string };
export const MODULOS: Modulo[] = UNI.map(([[x0, x1], y], i) => ({ n: i + 1, x0, x1, y, sec: SEC[i][0], rango: SEC[i][1], tema: SEC[i][2] }));
export const VANOS = 8, BALDAS = 6;

export type Estado = "disponible" | "prestado" | "consulta" | "reservado";
export type Ejemplar = { id: string; estado: Estado; vence?: string };
export type Libro = {
  id: string; titulo: string; autor: string; anio: number; dewey: string; mod: number; temas: string[];
  signatura: string; cara: "N" | "S"; vano: number; balda: number; ejemplares: Ejemplar[];
};

// [título, autor, año, dewey, módulo, temas]
const RAW: [string, string, number, string, number, string][] = [
  ["Cómo se hace una tesis", "Umberto Eco", 1977, "001.42", 1, "tesis investigación método escritura"],
  ["Code: The Hidden Language of Computer Hardware and Software", "Charles Petzold", 2000, "004.1", 2, "computación hardware lógica binario"],
  ["Make: Getting Started with Arduino", "Massimo Banzi", 2008, "004.16", 2, "arduino electrónica prototipo robótica sensores"],
  ["Designing Interactions", "Bill Moggridge", 2007, "004.019", 2, "interacción interfaces diseño de producto"],
  ["Processing: A Programming Handbook for Visual Designers", "Casey Reas, Ben Fry", 2007, "005.1", 2, "programación processing código creativo"],
  ["Don't Make Me Think", "Steve Krug", 2000, "006.7", 2, "usabilidad web interfaces experiencia de usuario"],
  ["Form+Code in Design, Art, and Architecture", "Casey Reas, Chandler McWilliams", 2010, "006.6", 2, "arte generativo código forma algoritmo"],
  ["Generative Design", "Hartmut Bohnacker, Benedikt Gross, Julia Laub", 2012, "006.6", 2, "arte generativo processing tipografía color"],
  ["The Nature of Code", "Daniel Shiffman", 2012, "006.6", 2, "simulación física código creativo"],
  ["Rules of Play", "Katie Salen, Eric Zimmerman", 2003, "006.7", 2, "videojuegos juego diseño de juegos interacción"],
  ["La sociedad del espectáculo", "Guy Debord", 1967, "306", 3, "sociedad imagen medios crítica"],
  ["Mitologías", "Roland Barthes", 1957, "306.4", 3, "semiología cultura signos publicidad"],
  ["El sistema de los objetos", "Jean Baudrillard", 1968, "306.3", 3, "objetos consumo diseño sociedad"],
  ["On Growth and Form", "D'Arcy Wentworth Thompson", 1917, "571.3", 4, "forma naturaleza geometría morfología"],
  ["Materials and Design", "Michael Ashby, Kara Johnson", 2002, "620.11", 4, "materiales selección diseño industrial materioteca"],
  ["Historia del arte", "E. H. Gombrich", 1950, "709", 5, "historia del arte pintura escultura"],
  ["Modos de ver", "John Berger", 1972, "701.1", 5, "imagen mirada publicidad pintura teoría"],
  ["La obra de arte en la época de su reproductibilidad técnica", "Walter Benjamin", 1936, "701.17", 5, "reproducción técnica fotografía cine teoría"],
  ["Punto y línea sobre el plano", "Vasili Kandinsky", 1926, "701.8", 5, "composición forma bauhaus teoría"],
  ["La interacción del color", "Josef Albers", 1963, "701.85", 5, "color percepción bauhaus"],
  ["Reflexión sobre el color", "Carlos Cruz-Diez", 1989, "701.85", 5, "color cinetismo venezuela arte óptico"],
  ["Arte y percepción visual", "Rudolf Arnheim", 1954, "701.15", 5, "percepción forma gestalt"],
  ["Hacia una arquitectura", "Le Corbusier", 1923, "720", 5, "arquitectura modernidad proporción"],
  ["La experiencia de la arquitectura", "Steen Eiler Rasmussen", 1957, "720.1", 5, "arquitectura espacio materiales"],
  ["Sculpture: Technique, Form, Content", "Arthur Williams", 1989, "731", 6, "escultura modelado talla técnica"],
  ["A Concise History of Modern Sculpture", "Herbert Read", 1964, "735", 6, "escultura moderna historia"],
  ["The Potter's Book", "Bernard Leach", 1940, "738.1", 6, "cerámica torno hornos esmaltes"],
  ["Clay and Glazes for the Potter", "Daniel Rhodes", 1957, "738.12", 6, "cerámica esmaltes arcilla hornos"],
  ["The Complete Metalsmith", "Tim McCreight", 1982, "739.2", 7, "metal orfebrería joyería soldadura"],
  ["Jewelry: Concepts and Technology", "Oppi Untracht", 1982, "739.27", 7, "joyería orfebrería técnicas metal"],
  ["Drawing on the Right Side of the Brain", "Betty Edwards", 1979, "741.2", 8, "dibujo percepción modelo"],
  ["Understanding Comics", "Scott McCloud", 1993, "741.5", 8, "cómic narrativa ilustración"],
  ["Grid Systems in Graphic Design", "Josef Müller-Brockmann", 1981, "741.6", 9, "retícula diseño gráfico tipografía composición suiza"],
  ["Designing Programmes", "Karl Gerstner", 1964, "741.6", 9, "sistemas retícula programa diseño gráfico"],
  ["Diseño y comunicación visual", "Bruno Munari", 1968, "741.6", 9, "comunicación visual método diseño"],
  ["Graphic Design: A New History", "Stephen J. Eskilson", 2007, "741.6", 9, "historia del diseño gráfico cartel"],
  ["Pensar con tipos", "Ellen Lupton", 2004, "741.6", 9, "tipografía retícula texto letra"],
  ["The Elements of Typographic Style", "Robert Bringhurst", 1992, "741.6", 9, "tipografía letra composición libro"],
  ["The Form of the Book", "Jan Tschichold", 1975, "741.64", 9, "libro edición tipografía proporción"],
  ["The Materials of the Artist", "Max Doerner", 1921, "751.2", 10, "pintura pigmentos técnicas óleo materiales"],
  ["The Complete Printmaker", "John Ross, Clare Romano", 1972, "760", 10, "grabado estampa imprenta técnicas"],
  ["Printmaking: A Complete Guide to Materials and Processes", "Beth Grabowski, Bill Fick", 2009, "760.28", 10, "grabado serigrafía litografía estampa"],
  ["Screenprinting: The Complete Water-Based System", "Robert Adam, Carol Robertson", 2003, "764.8", 10, "serigrafía pantalla tintas al agua estampa"],
  ["Sobre la fotografía", "Susan Sontag", 1977, "770.1", 11, "fotografía teoría imagen"],
  ["La cámara lúcida", "Roland Barthes", 1980, "770.1", 11, "fotografía teoría punctum"],
  ["The Photographer's Eye", "John Szarkowski", 1966, "770.1", 11, "fotografía composición encuadre"],
  ["The Camera", "Ansel Adams", 1980, "771.3", 11, "cámara fotografía analógica técnica"],
  ["The Negative", "Ansel Adams", 1981, "771.4", 11, "revelado laboratorio negativo cuarto oscuro"],
  ["Light: Science and Magic", "Fil Hunter, Steven Biver, Paul Fuqua", 1990, "778.72", 12, "iluminación estudio plató luz"],
  ["Esculpir en el tiempo", "Andréi Tarkovski", 1986, "791.43", 13, "cine dirección tiempo imagen"],
  ["En el momento del parpadeo", "Walter Murch", 1995, "791.43", 13, "montaje edición cine"],
  ["The Animator's Survival Kit", "Richard Williams", 2001, "791.433", 13, "animación movimiento dibujo"],
  ["Film Art: An Introduction", "David Bordwell, Kristin Thompson", 1979, "791.43", 13, "cine lenguaje narrativa forma"],
  ["The Soundscape", "R. Murray Schafer", 1977, "780.1", 14, "paisaje sonoro escucha ruido sonido"],
  ["El ruido eterno", "Alex Ross", 2007, "780.904", 14, "música siglo xx historia"],
  ["Audio Culture: Readings in Modern Music", "Christoph Cox, Daniel Warner", 2004, "781.1", 14, "música experimental sonido teoría"],
  ["This Is Your Brain on Music", "Daniel J. Levitin", 2006, "781.11", 14, "música percepción cerebro"],
  ["Sound Design: The Expressive Power of Music, Voice and Sound Effects in Cinema", "David Sonnenschein", 2001, "786.7", 15, "diseño sonoro cine foley efectos"],
  ["Electronic Music", "Nick Collins, Margaret Schedel, Scott Wilson", 2013, "786.7", 15, "música electrónica síntesis sintetizador"],
  ["Mixing Secrets for the Small Studio", "Mike Senior", 2011, "789.9", 15, "mezcla grabación estudio producción"],
];

function sinTilde(s: string) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
function apellido(a: string) { const p = a.split(",")[0].trim().split(" "); return p[p.length - 1]; }
const HOY = new Date("2026-12-14");
function fecha(d: number) { const x = new Date(HOY); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); }

export const LIBROS: Libro[] = (() => {
  const porMod: Record<number, number[]> = {};
  RAW.forEach((r, i) => { (porMod[r[4]] ||= []).push(i); });
  const out: Libro[] = [];
  RAW.forEach(([titulo, autor, anio, dewey, mod, temas], i) => {
    const m = MODULOS[mod - 1];
    const orden = porMod[mod].slice().sort((a, b) => parseFloat(RAW[a][3]) - parseFloat(RAW[b][3]) || apellido(RAW[a][1]).localeCompare(apellido(RAW[b][1])));
    const k = orden.indexOf(i), n = orden.length;
    // el orden de la signatura recorre la cara sur y luego la norte, vano a vano, balda a balda
    const celda = Math.min(95, Math.floor(((k + 0.5) / n) * 96));
    const cara: "N" | "S" = celda < 48 ? "S" : "N", c = celda % 48;
    let vano = Math.floor(c / 6) + 1, balda = (c % 6) + 1, caraF = cara;
    if (titulo.startsWith("Grid Systems")) { caraF = "N"; vano = 4; balda = 3; }          // = render del localizador
    const ap = sinTilde(apellido(autor)).toUpperCase().slice(0, 3);
    const signatura = `${m.sec} ${dewey} ${ap} ${sinTilde(titulo.replace(/^(the|la|el|los|las|a|en) /i, "")).charAt(0)}`;
    const nEj = 1 + ((i * 7) % 3);
    const ejemplares: Ejemplar[] = Array.from({ length: nEj }, (_, j) => {
      const h = (i * 13 + j * 5) % 10;
      const estado: Estado = h < 5 ? "disponible" : h < 8 ? "prestado" : h < 9 ? "reservado" : "consulta";
      return { id: `${String(100000 + i * 17 + j)}`, estado, vence: estado === "prestado" ? fecha(3 + ((i + j * 4) % 18)) : undefined };
    });
    out.push({ id: `b${i + 1}`, titulo, autor, anio, dewey, mod, temas: temas.split(" "), signatura, cara: caraF, vano, balda, ejemplares });
  });
  return out;
})();

export function buscar(q: string, sec?: Sec | "") {
  const t = sinTilde(q).split(/\s+/).filter((w) => w.length > 1);
  const res = LIBROS.map((b) => {
    const m = MODULOS[b.mod - 1];
    if (sec && m.sec !== sec) return null;
    if (!t.length) return { b, s: 0 };
    const tit = sinTilde(b.titulo), aut = sinTilde(b.autor), tem = sinTilde(b.temas.join(" ") + " " + m.tema), cod = sinTilde(b.signatura + " " + b.dewey + " " + NOMBRE[m.sec]);
    let s = 0;
    for (const w of t) {
      const k = (tit.includes(w) ? 3 : 0) + (aut.includes(w) ? 3 : 0) + (tem.includes(w) ? 2 : 0) + (cod.includes(w) ? 2 : 0);
      if (!k) return null;
      s += k;
    }
    return { b, s };
  }).filter(Boolean) as { b: Libro; s: number }[];
  return res.sort((a, b) => b.s - a.s || parseFloat(a.b.dewey) - parseFloat(b.b.dewey)).map((r) => r.b);
}
export function ubicacion(b: Libro) { return `M${String(b.mod).padStart(2, "0")}-${b.cara}-V${b.vano}-B${b.balda}`; }
export function disponibles(b: Libro) { return b.ejemplares.filter((e) => e.estado === "disponible").length; }
export function fechaCorta(iso?: string) {
  if (!iso) return "";
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][m - 1]}`;
}
