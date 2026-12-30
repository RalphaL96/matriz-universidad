// Identidad sonora: qué suena, dónde y cuándo se enciende cada trazo del UM.
// Los audios están en public/nfc/sonido/<id>.mp3 y salen de la síntesis propia del proyecto, sin muestras de terceros.
export type Grupo = "molde" | "taller" | "voces";
export type Sonido = { grupo: Grupo; nombre: string; uso: string; tomas: { id: string; toma: string }[] };

export const GRUPOS: { id: Grupo; corto: string; titulo: string; texto: string }[] = [
  { id: "molde", corto: "Día a día", titulo: "Molde", texto: "Madera y metal golpeados con mazo. Los timbres y avisos de todos los días." },
  { id: "taller", corto: "Eventos", titulo: "Taller", texto: "Prensa, rasero y barras de metal. La campaña, las funciones y los eventos." },
  { id: "voces", corto: "Facultades", titulo: "Las cinco voces", texto: "Cada facultad toca el motivo con su instrumento y al final pone la nota que falta." },
];

export const VIDEOS = [
  { id: "firma", nombre: "La firma en movimiento", uso: "Cada golpe cae en un cambio de imagen, y cada facultad suena cuando llena el signo.", ancho: 1920, alto: 1080 },
  { id: "tunel", nombre: "El túnel de llegada", uso: "El recorrido visto desde la ventana del tren, hasta el aviso de la estación Matriz.", ancho: 1280, alto: 720 },
];

export const SONIDOS: Sonido[] = [
  { grupo: "molde", nombre: "Entrada a clase", uso: "Pasillos y Ágora. Primero la U, luego el UM entero.", tomas: [{ id: "A_entrada", toma: "" }] },
  { grupo: "molde", nombre: "Falta poco para terminar", uso: "Dentro del aula, en el último 10 % de PAUTA. Solo la U, muy suave.", tomas: [{ id: "A_preaviso", toma: "" }] },
  { grupo: "molde", nombre: "Fin de clase", uso: "Aula y pasillos. El UM al revés: el signo se retira.", tomas: [{ id: "A_fin", toma: "" }] },
  { grupo: "molde", nombre: "Aviso de voz", uso: "Antes de hablar por megafonía. Solo la M, que llama la atención.", tomas: [{ id: "A_aviso", toma: "" }] },
  { grupo: "molde", nombre: "Ascensor", uso: "Una nota por facultad al llegar al piso. Suena una vez si sube y dos si baja.", tomas: [{ id: "M_ascensor", toma: "" }] },
  { grupo: "molde", nombre: "Carnet aceptado", uso: "Torniquetes, tótems y talleres. Dos notas que suben.", tomas: [{ id: "M_carnet_si", toma: "" }] },
  { grupo: "molde", nombre: "Carnet rechazado", uso: "La misma nota grave, dos veces. Se distingue sin mirar.", tomas: [{ id: "M_carnet_no", toma: "" }] },
  { grupo: "molde", nombre: "Notificación de la app", uso: "Dos notas de la U, con vibración del mismo ritmo.", tomas: [{ id: "M_app", toma: "" }] },
  { grupo: "molde", nombre: "Máquina o reserva lista", uso: "Taller y app, con la nota de cada facultad.", tomas: [{ id: "M_maquina_PIG", toma: "Pigmento" }, { id: "M_maquina_MAT", toma: "Materia" }, { id: "M_maquina_LUZ", toma: "Luz" }, { id: "M_maquina_OND", toma: "Onda" }, { id: "M_maquina_COD", toma: "Código" }] },
  { grupo: "molde", nombre: "Próxima estación Matriz", uso: "Tren y andén. Cinco destellos, uno por facultad, y llega el UM.", tomas: [{ id: "A_metro", toma: "" }] },
  { grupo: "molde", nombre: "La universidad cierra", uso: "Todo el edificio, 15 minutos antes. El signo al revés, dos veces.", tomas: [{ id: "A_cierre", toma: "" }] },
  { grupo: "molde", nombre: "Música del Ágora", uso: "Fondo para el día, la feria y las exposiciones. Se repite sin corte.", tomas: [{ id: "A_agora", toma: "" }] },
  { grupo: "molde", nombre: "Firma de la app", uso: "Al abrir la app y al comenzar un acto.", tomas: [{ id: "A_firma", toma: "" }] },
  { grupo: "taller", nombre: "Firma de campaña", uso: "Cierra los videos y las piezas de redes.", tomas: [{ id: "B_firma", toma: "" }] },
  { grupo: "taller", nombre: "La matriz ______", uso: "Base de la campaña. El espacio en blanco son cinco pasos de silencio, y lo llena una facultad distinta cada vez.", tomas: [{ id: "T_campana", toma: "" }] },
  { grupo: "taller", nombre: "Llamadas a función", uso: "Auditorio y Caja Negra. La U, luego el UM, luego el UM con redoble.", tomas: [{ id: "T_llamada_1", toma: "Primera" }, { id: "T_llamada_2", toma: "Segunda" }, { id: "T_llamada_3", toma: "Tercera" }] },
  { grupo: "taller", nombre: "Entregas y jurados", uso: "Abre la presentación con la voz de la facultad.", tomas: [{ id: "T_entrega_PIG", toma: "Pigmento" }, { id: "T_entrega_MAT", toma: "Materia" }, { id: "T_entrega_LUZ", toma: "Luz" }, { id: "T_entrega_OND", toma: "Onda" }, { id: "T_entrega_COD", toma: "Código" }] },
  { grupo: "taller", nombre: "El Ágora en noche de evento", uso: "Inauguraciones, ferias y noche de lanzamiento. Se repite sin corte.", tomas: [{ id: "B_agora", toma: "" }] },
  { grupo: "taller", nombre: "Acto de grado", uso: "Molde abre, cada facultad entra con su nota y Taller se suma al final.", tomas: [{ id: "MT_grado", toma: "" }] },
  { grupo: "voces", nombre: "Pigmento", uso: "Cuatro pasadas de tinta con el registro corrido. Pone el fa sostenido.", tomas: [{ id: "F_PIG", toma: "" }] },
  { grupo: "voces", nombre: "Materia", uso: "Metal y barro golpeados, con cuerpo grave. Pone el do.", tomas: [{ id: "F_MAT", toma: "" }] },
  { grupo: "voces", nombre: "Luz", uso: "Vidrio frotado y clic de obturador. Pone el do sostenido.", tomas: [{ id: "F_LUZ", toma: "" }] },
  { grupo: "voces", nombre: "Onda", uso: "Un oscilador que nace recto y empieza a ondular. Pone el sol.", tomas: [{ id: "F_OND", toma: "" }] },
  { grupo: "voces", nombre: "Código", uso: "Un pulso por escalones, sin curvas. Pone el si.", tomas: [{ id: "F_COD", toma: "" }] },
];

// [segundo, evento]: 0 a 5 enciende un trazo, -1 a -6 lo apaga, 6 enciende todo, 7 apaga todo;
// el código de una facultad cambia el color y "" lo devuelve al papel.
export const EVENTOS: Record<string, { dur: number; ev: (number | string)[][] }> = {
  A_entrada: { dur: 5.54, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.115,7],[1.125,0],[1.5,1],[1.875,2],[2.25,3],[2.75,4],[3.125,5]] },
  A_preaviso: { dur: 3.27, ev: [[0,7],[0,0],[0.625,1],[1.25,2]] },
  A_fin: { dur: 4.76, ev: [[0,6],[0,-6],[0.375,-5],[0.875,-4],[1.25,-3],[1.688,-1],[2.25,-2]] },
  A_aviso: { dur: 2.4, ev: [[0,7],[0,3],[0.5,4],[0.875,5]] },
  M_ascensor: { dur: 10.06, ev: [[0,7],[0,"PIG"],[0,6],[1.5,7],[1.5,"MAT"],[1.5,6],[3,7],[3,"LUZ"],[3,6],[4.5,7],[4.5,"OND"],[4.5,6],[6,7],[6,"COD"],[6,6],[7.9,7],[7.9,"OND"],[7.9,6]] },
  M_carnet_si: { dur: 1.6, ev: [[0,7],[0,3],[0,4],[0.125,5]] },
  M_carnet_no: { dur: 1.4, ev: [[0,7],[0,1],[0.175,7],[0.188,1]] },
  M_app: { dur: 1.53, ev: [[0,7],[0,0],[0.188,1],[0.188,2]] },
  M_maquina_PIG: { dur: 1.81, ev: [[0,7],[0,"PIG"],[0,0],[0,1],[0,2],[0.25,6]] },
  M_maquina_MAT: { dur: 2.12, ev: [[0,7],[0,"MAT"],[0,0],[0,1],[0,2],[0.25,6]] },
  M_maquina_LUZ: { dur: 2.48, ev: [[0,7],[0,"LUZ"],[0,0],[0,1],[0,2],[0.25,6]] },
  M_maquina_OND: { dur: 2.09, ev: [[0,7],[0,"OND"],[0,0],[0,1],[0,2],[0.25,6]] },
  M_maquina_COD: { dur: 1.77, ev: [[0,7],[0,"COD"],[0,0],[0,1],[0,2],[0.25,6]] },
  A_metro: { dur: 6.68, ev: [[0,7],[0,"PIG"],[0,0],[0.6,"MAT"],[0.6,1],[1.104,"LUZ"],[1.104,2],[1.527,"OND"],[1.527,3],[1.883,"COD"],[1.883,4],[2.2220000000000004,7],[2.2220000000000004,""],[2.232,0],[2.607,1],[2.982,2],[3.357,3],[3.857,4],[4.232,5]] },
  A_cierre: { dur: 12.35, ev: [[0,6],[0,-6],[0.5,-5],[1.125,-4],[1.75,-3],[2.375,-1],[3.125,-2],[6.390000000000001,6],[6.4,-6],[6.94,-5],[7.615,-4],[8.29,-3],[8.965,-1],[9.775,-2]] },
  A_agora: { dur: 40.5, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5],[2.25,7],[2.25,0],[2.625,1],[3,2],[3.375,3],[3.875,4],[4.25,5],[4.5,7],[4.5,0],[4.875,1],[5.25,2],[5.625,3],[6.125,4],[6.5,5],[6.75,7],[6.75,0],[7.125,1],[7.5,2],[7.875,3],[8.375,4],[8.75,5],[9,7],[9,0],[9.375,1],[9.75,2],[10.125,3],[10.625,4],[11,5],[11.25,7],[11.25,0],[11.625,1],[12,2],[12.375,3],[12.875,4],[13.25,5],[13.5,7],[13.5,0],[13.875,1],[14.25,2],[14.625,3],[15.125,4],[15.5,5],[15.75,7],[15.75,0],[16.125,1],[16.5,2],[16.875,3],[17.375,4],[17.75,5],[18,7],[18,0],[18.375,1],[18.75,2],[19.125,3],[19.625,4],[20,5],[20.25,7],[20.25,0],[20.625,1],[21,2],[21.375,3],[21.875,4],[22.25,5],[22.5,7],[22.5,0],[22.875,1],[23.25,2],[23.625,3],[24.125,4],[24.5,5],[24.75,7],[24.75,0],[25.125,1],[25.5,2],[25.875,3],[26.375,4],[26.75,5],[27,7],[27,0],[27.375,1],[27.75,2],[28.125,3],[28.625,4],[29,5],[29.25,7],[29.25,0],[29.625,1],[30,2],[30.375,3],[30.875,4],[31.25,5],[31.5,7],[31.5,0],[31.875,1],[32.25,2],[32.625,3],[33.125,4],[33.5,5],[33.75,7],[33.75,0],[34.125,1],[34.5,2],[34.875,3],[35.375,4],[35.75,5],[36,7],[36,0],[36.375,1],[36.75,2],[37.125,3],[37.625,4],[38,5],[38.25,7],[38.25,0],[38.625,1],[39,2],[39.375,3],[39.875,4],[40.25,5]] },
  A_firma: { dur: 4.4, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5]] },
  B_firma: { dur: 2.94, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5]] },
  T_campana: { dur: 25.68, ev: [[0,7],[0,7],[0,""],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5],[2.875,"PIG"],[2.875,6],[4.5,7],[4.5,""],[4.5,0],[4.875,1],[5.25,2],[5.625,3],[6.125,4],[6.5,5],[7.375,"MAT"],[7.375,6],[9,7],[9,""],[9,0],[9.375,1],[9.75,2],[10.125,3],[10.625,4],[11,5],[11.875,"LUZ"],[11.875,6],[13.5,7],[13.5,""],[13.5,0],[13.875,1],[14.25,2],[14.625,3],[15.125,4],[15.5,5],[16.375,"OND"],[16.375,6],[18,7],[18,""],[18,0],[18.375,1],[18.75,2],[19.125,3],[19.625,4],[20,5],[20.875,"COD"],[20.875,6],[22.5,7],[22.5,""],[22.5,0],[22.875,1],[23.25,2],[23.625,3],[24.125,4],[24.5,5]] },
  T_llamada_1: { dur: 1.69, ev: [[0,7],[0,0],[0.375,1],[0.75,2]] },
  T_llamada_2: { dur: 2.94, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5]] },
  T_llamada_3: { dur: 5.38, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5],[2.25,7],[3.375,6]] },
  T_entrega_PIG: { dur: 5.78, ev: [[0,7],[0,"PIG"],[2.25,0],[2.625,1],[3,2],[3.375,3],[3.875,4],[4.25,5],[4.5,6]] },
  T_entrega_MAT: { dur: 6.15, ev: [[0,7],[0,"MAT"],[2.25,0],[2.625,1],[3,2],[3.375,3],[3.875,4],[4.25,5],[4.5,6]] },
  T_entrega_LUZ: { dur: 6.5, ev: [[0,7],[0,"LUZ"],[2.25,0],[2.625,1],[3,2],[3.375,3],[3.875,4],[4.25,5],[4.5,6]] },
  T_entrega_OND: { dur: 6.05, ev: [[0,7],[0,"OND"],[2.25,0],[2.625,1],[3,2],[3.375,3],[3.875,4],[4.25,5],[4.5,6]] },
  T_entrega_COD: { dur: 5.37, ev: [[0,7],[0,"COD"],[2.25,0],[2.625,1],[3,2],[3.375,3],[3.875,4],[4.25,5],[4.5,6]] },
  B_agora: { dur: 40.5, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5],[2.25,7],[2.25,0],[2.625,1],[3,2],[3.375,3],[3.875,4],[4.25,5],[4.5,7],[4.5,0],[4.875,1],[5.25,2],[5.625,3],[6.125,4],[6.5,5],[6.75,7],[6.75,0],[7.125,1],[7.5,2],[7.875,3],[8.375,4],[8.75,5],[9,7],[9,0],[9.375,1],[9.75,2],[10.125,3],[10.625,4],[11,5],[11.25,7],[11.25,0],[11.625,1],[12,2],[12.375,3],[12.875,4],[13.25,5],[13.5,7],[13.5,0],[13.875,1],[14.25,2],[14.625,3],[15.125,4],[15.5,5],[15.75,7],[15.75,0],[16.125,1],[16.5,2],[16.875,3],[17.375,4],[17.75,5],[18,7],[18,0],[18.375,1],[18.75,2],[19.125,3],[19.625,4],[20,5],[20.25,7],[20.25,0],[20.625,1],[21,2],[21.375,3],[21.875,4],[22.25,5],[22.5,7],[22.5,0],[22.875,1],[23.25,2],[23.625,3],[24.125,4],[24.5,5],[24.75,7],[24.75,0],[25.125,1],[25.5,2],[25.875,3],[26.375,4],[26.75,5],[27,7],[27,0],[27.375,1],[27.75,2],[28.125,3],[28.625,4],[29,5],[29.25,7],[29.25,0],[29.625,1],[30,2],[30.375,3],[30.875,4],[31.25,5],[31.5,7],[31.5,0],[31.875,1],[32.25,2],[32.625,3],[33.125,4],[33.5,5],[33.75,7],[33.75,0],[34.125,1],[34.5,2],[34.875,3],[35.375,4],[35.75,5],[36,7],[36,0],[36.375,1],[36.75,2],[37.125,3],[37.625,4],[38,5],[38.25,7],[38.25,0],[38.625,1],[39,2],[39.375,3],[39.875,4],[40.25,5]] },
  MT_grado: { dur: 46.64, ev: [[0,7],[0,0],[0.75,1],[1.5,2],[2.25,3],[3.25,4],[4,5],[4.45,7],[4.5,0],[5.25,1],[6,2],[6.75,3],[7.75,4],[8.5,5],[8.95,7],[9,"PIG"],[9,0],[9.375,1],[9.75,2],[10.125,3],[10.625,4],[11,5],[11.2,7],[11.25,0],[11.625,1],[12,2],[12.375,3],[12.875,4],[13.25,5],[13.5,"MAT"],[13.5,0],[13.875,1],[14.25,2],[14.625,3],[15.125,4],[15.5,5],[15.7,7],[15.75,0],[16.125,1],[16.5,2],[16.875,3],[17.375,4],[17.75,5],[18,"LUZ"],[18,0],[18.375,1],[18.75,2],[19.125,3],[19.625,4],[20,5],[20.2,7],[20.25,0],[20.625,1],[21,2],[21.375,3],[21.875,4],[22.25,5],[22.5,"OND"],[22.5,0],[22.875,1],[23.25,2],[23.625,3],[24.125,4],[24.5,5],[24.7,7],[24.75,0],[25.125,1],[25.5,2],[25.875,3],[26.375,4],[26.75,5],[27,"COD"],[27,0],[27.375,1],[27.75,2],[28.125,3],[28.625,4],[29,5],[29.2,7],[29.25,0],[29.625,1],[30,2],[30.375,3],[30.875,4],[31.25,5],[31.5,7],[31.5,""],[31.5,0],[31.875,1],[32.25,2],[32.625,3],[33.125,4],[33.5,5],[33.72,7],[33.75,0],[34.125,1],[34.5,2],[34.875,3],[35.375,4],[35.75,5],[35.97,7],[36,0],[36.375,1],[36.75,2],[37.125,3],[37.625,4],[38,5],[38.25,"PIG"],[38.625,"MAT"],[39,"LUZ"],[39.375,"OND"],[39.75,"COD"],[40.25,""],[40.25,6]] },
  F_PIG: { dur: 3.8, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5],[2.5,6]] },
  F_MAT: { dur: 4.33, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5],[2.5,6]] },
  F_LUZ: { dur: 5.17, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5],[2.5,6]] },
  F_OND: { dur: 4.43, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5],[2.5,6]] },
  F_COD: { dur: 3.25, ev: [[0,7],[0,0],[0.375,1],[0.75,2],[1.125,3],[1.625,4],[2,5],[2.5,6]] },
};
