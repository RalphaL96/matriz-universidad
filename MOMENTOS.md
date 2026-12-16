# Momentos de diseño · plantilla de la web de MATRIZ

La web ya tiene la estructura de la propuesta (20 secciones) y las 8 correcciones de la auditoría.
Lo que falta son los **momentos**: escenas, profundidad, 3D y transiciones que hacen que no sea
una web corriente. Esta plantilla deja preparado dónde entra cada uno.

## Cómo está armado

- **`<Momento id="…">`** (`src/components/Momento.tsx`) marca un punto de anclaje. Lo que va dentro
  es la versión estática de hoy y se queda como respaldo con movimiento reducido o sin JavaScript.
- **`src/lib/momentos.ts`** es el registro: cada id tiene su página, su tipo y una idea de partida.
  Un id que no está en el registro no compila.
- **`MomentosMotor`** (en `src/app/layout.tsx`) es el único motor, para toda la web:
  - pone `--p` en cada momento: `0` cuando entra por abajo de la pantalla y `1` cuando sale por arriba;
  - pone `data-visible="1"` mientras está en pantalla, para revelados con CSS;
  - pone `data-movimiento="reducido"` en `<html>` si la persona pidió menos movimiento.
- **Guía visual:** abre cualquier página con `?momentos=1` y cada momento aparece marcado en rosa con
  su nombre y su tipo. `?momentos=0` lo apaga. La lista completa está en **/momentos**.

## Tipos

| Tipo | Para qué |
| --- | --- |
| `escena` | La sección se fija y avanza con `--p` (scroll narrativo) |
| `profundidad` | Capas a distinta velocidad o en perspectiva |
| `3d` | Lienzo three.js o el modelo del edificio (`Mapa3D.tsx` ya existe) |
| `transicion` | Paso entre páginas o entre estados |
| `revelado` | Aparición al entrar en pantalla |
| `cursor` | Respuesta al puntero (la trama de `Tecnica.tsx` ya lo hace) |

## Cómo se diseña un momento

1. Busca el id en `/momentos` o con `?momentos=1` en la página.
2. Escribe el momento como un componente propio (por ejemplo `src/momentos/PortadaUmbral.tsx`) y
   ponlo **dentro** del `<Momento>` correspondiente, junto al contenido o en su lugar.
3. Lee `--p` desde CSS (`transform: translateY(calc(var(--p) * -40px))`) o desde JS
   (`getComputedStyle(el).getPropertyValue("--p")`). Para escenas fijas, da al `<Momento>` una
   altura mayor que la pantalla y usa `position: sticky` dentro.
4. Respeta `prefers-reduced-motion`: con `html[data-movimiento="reducido"]` el momento se queda en
   su estado final, sin animar.
5. Reglas de marca que siguen valiendo: el logo UM nunca se recorta ni lleva degradado; los signos de
   puntuación no chocan con las palabras; sin viudas en los textos.

## Ejemplo

```tsx
// Dentro de src/app/page.tsx ya está:
<Momento id="portada-metodo" className="grid3">…Matriz · Prueba · Tiraje…</Momento>

// Un primer movimiento sin JavaScript extra, en globals.css:
[data-momento="portada-metodo"] > div { transform: translateY(calc((1 - var(--p)) * 40px)); }
html[data-movimiento="reducido"] [data-momento="portada-metodo"] > div { transform: none; }
```

## Revisar enlaces

`npm run build && npm start`, y en otra terminal `node scripts/revisar-enlaces.mjs`: recorre todos
los enlaces internos desde la portada y comprueba que el pie no repite destinos.
