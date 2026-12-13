<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-itinerary>` — Itinerario

**Itinerary** · *Itinerário* · Categoría: Listas y árboles · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-itinerary.html

Itinerario de viaje («Mi viaje»): días en una línea de tiempo, cada uno con
sus actividades (foto, hora, estado), un menú por actividad y «Agregar
actividad». Debajo, recuentos de lugares, servicios y reservas.

- `layout="board"`: los días como tarjetas en columnas (la vista «itinerario
  completo»); en anchos pequeños se apilan.
- `highlight` en una actividad la resalta como recién agregada.
El componente solo muestra y avisa: la página decide qué hacer con cada
evento (abrir un buscador, mover o quitar la actividad…).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `dates` | `dates` | `string` | — | Fechas del viaje («12 may – 15 may · 4 días»). |
| `days` | `days` | `ItineraryDay[] \| string` | `[]` | Días (array o JSON). |
| `editable` | `editable` | `boolean` | `true` | Muestra «Agregar actividad», el menú de cada actividad y el botón de editar. |
| `empty-text` | `emptyText` | `string` | — | Texto cuando no hay días. |
| `heading` | `heading` | `string` | — | Nombre del viaje («Viaje a Cusco»). |
| `hide-stats` | `hideStats` | `boolean` | `false` | Oculta los recuentos. |
| `layout` | `layout` | `"board" \| "timeline"` | `'timeline'` | `timeline`: días en una línea de tiempo (barra lateral). `board`: días en columnas. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiAdd` | `{ day: number; }` | «Agregar actividad»; detalle: índice del día. |
| `samiEdit` | `void` | Botón de editar el viaje (lápiz). |
| `samiItemAction` | `ItineraryAction` | Acción del menú de una actividad. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Pie (p. ej. «Ver itinerario completo»). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ItineraryDay`

```ts
export interface ItineraryDay {
  id?: string;
  /** «Día 1». Por defecto se numera solo. */
  title?: string;
  /** Fecha (texto libre, «12 may»). */
  date?: string;
  items: ItineraryItem[];
}
```

### `ItineraryAction`

```ts
export interface ItineraryAction {
  action: 'open' | 'up' | 'down' | 'remove';
  day: number;
  item: ItineraryItem;
}
```

## Usa por dentro

`sami-icon`, `sami-button`, `sami-badge`, `sami-popover`, `sami-menu-item`
