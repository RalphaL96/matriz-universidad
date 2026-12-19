// Registro de momentos de diseño. Cada entrada es un punto de anclaje en la plantilla
// donde después entra una escena, profundidad, 3D o una transición. Hoy cada momento muestra
// su versión estática (lo que hay dentro de <Momento>), que sirve también de respaldo
// con movimiento reducido y sin JavaScript.
//
// Para ver dónde está cada uno: abre cualquier página con ?momentos=1, o la lista en /momentos.
// Guía completa: MOMENTOS.md en la raíz del repositorio.

export type TipoMomento = "escena" | "profundidad" | "3d" | "transicion" | "revelado" | "cursor";

export const TIPOS: Record<TipoMomento, string> = {
  escena: "Escena ligada al scroll: la sección se fija y avanza con --p (0 a 1)",
  profundidad: "Capas a distinta velocidad o en perspectiva (fondo, medio, frente)",
  "3d": "Lienzo three.js o modelo del edificio",
  transicion: "Paso entre páginas o entre estados",
  revelado: "Aparición al entrar en pantalla (data-visible)",
  cursor: "Respuesta al puntero: la trama, el registro, la tinta",
};

export const MOMENTOS = {
  "portada-umbral": { pagina: "/", tipo: "escena", idea: "Entrada al sitio: el logo UM como molde que se llena con las cinco tramas antes de abrir el titular." },
  "portada-tramas": { pagina: "/", tipo: "cursor", idea: "Las cinco tramas de facultad reaccionan al puntero (ya animadas en Tecnica.tsx); aquí cabe el paso a la facultad." },
  "portada-tiraje": { pagina: "/", tipo: "revelado", idea: "Las obras del Tiraje entran como pliegos que salen de la prensa." },
  "portada-metodo": { pagina: "/", tipo: "escena", idea: "Matriz, Prueba y Tiraje como una sola escena fija: la misma pieza pasa de molde a prueba a edición." },
  "portada-edificio": { pagina: "/", tipo: "3d", idea: "El edificio en 3D (Mapa3D.tsx) girando; al bajar, las plantas se separan." },
  "facultades-pisos": { pagina: "/facultades", tipo: "profundidad", idea: "Las cinco facultades apiladas como pisos del edificio; al bajar se recorre de PB al piso 5." },
  "facultad-portada": { pagina: "/facultades/[id]", tipo: "escena", idea: "La técnica de la facultad llena la pantalla (semitono, achurado, píxel, ecualizador, Truchet) y se retira para dejar el nombre." },
  "facultad-taller": { pagina: "/facultades/[id]", tipo: "profundidad", idea: "Render del taller en capas: máquinas al frente, taller al fondo." },
  "carrera-plan": { pagina: "/facultades/[id]/[carrera]", tipo: "escena", idea: "Los 8 semestres como una línea de pruebas que se imprime al bajar." },
  "elige-preguntas": { pagina: "/elige", tipo: "transicion", idea: "Cada respuesta tiñe la trama del color de la facultad que suma; el resultado es una trama mezclada." },
  "elige-resultado": { pagina: "/elige/[id]", tipo: "revelado", idea: "La matriz elegida se revela como un tiraje: de prueba gris a color pleno." },
  "obra-indice": { pagina: "/obra", tipo: "transicion", idea: "Los filtros reordenan las obras como pliegos que se barajan." },
  "obra-pieza": { pagina: "/obra/[slug]", tipo: "profundidad", idea: "La pieza final al centro y la bitácora detrás, prueba por prueba." },
  "obra-bitacora": { pagina: "/obra/[slug]", tipo: "escena", idea: "Las pruebas pasan en secuencia hasta coincidir en el tiraje (como en los doce pliegos)." },
  "admision-calendario": { pagina: "/admision", tipo: "revelado", idea: "Las fechas aparecen como una cuenta regresiva al 30 de abril." },
  "postular-pasos": { pagina: "/admision/postular", tipo: "transicion", idea: "Los tres pasos como capas de una impresión a tres tintas que se superponen." },
  "postular-folio": { pagina: "/admision/postular", tipo: "revelado", idea: "El folio UM-2028 se estampa como un sello." },
  "costos-simulador": { pagina: "/admision/costos", tipo: "cursor", idea: "El monto se recompone en vivo con cada beca, como una barra de control." },
  "edificio-portada": { pagina: "/edificio", tipo: "3d", idea: "Llegada en 3D: del metro (−1) a la plaza y al Ágora." },
  "edificio-pisos": { pagina: "/edificio", tipo: "escena", idea: "Corte del edificio que sube piso a piso con el scroll." },
  "edificio-espacios": { pagina: "/edificio", tipo: "escena", idea: "Recorrido por los espacios del edificio: cada grupo entra como un plano que se abre del metro a los jardines del techo." },
  "edificio-llegar": { pagina: "/edificio", tipo: "profundidad", idea: "Mapa de llegada con las rutas de metro, autobús y carro en capas." },
  "agenda-calendario": { pagina: "/agenda", tipo: "revelado", idea: "Los días se encienden como la consola de luces de la Caja Negra." },
  "evento-portada": { pagina: "/agenda/[evento]", tipo: "escena", idea: "La sala del evento en penumbra que se ilumina al bajar." },
  "evento-entrada": { pagina: "/agenda/[evento]", tipo: "revelado", idea: "La entrada con QR sale como un boleto impreso." },
  "universidad-ubicador": { pagina: "/universidad", tipo: "3d", idea: "El mapa 3D de los tótems: el edificio gira y, al elegir una clase, las plantas que sobran salen volando y se dibuja la ruta." },
  "universidad-manifiesto": { pagina: "/universidad", tipo: "escena", idea: "El manifiesto palabra a palabra sobre el logo UM como molde." },
  "familias-portada": { pagina: "/familias", tipo: "profundidad", idea: "Foto del Ágora en capas: la familia entra con el aspirante." },
  "egresados-portada": { pagina: "/egresados", tipo: "revelado", idea: "Las obras de egresados como un muro que se completa." },
  "convocatorias-tablon": { pagina: "/convocatorias", tipo: "revelado", idea: "El tablón como carteles que se pegan uno sobre otro." },
  "aliados-caminos": { pagina: "/aliados", tipo: "cursor", idea: "Los tres caminos responden al puntero con la trama de su uso." },
  "prensa-kit": { pagina: "/prensa", tipo: "revelado", idea: "El kit se despliega como una carpeta de prensa." },
  "entrar-roles": { pagina: "/entrar", tipo: "transicion", idea: "El carnet gira y cambia de cara según el rol." },
} as const satisfies Record<string, { pagina: string; tipo: TipoMomento; idea: string }>;

export type MomentoId = keyof typeof MOMENTOS;
