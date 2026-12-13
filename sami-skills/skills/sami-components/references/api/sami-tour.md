<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-tour>` — Recorrido guiado

**Guided tour** · *Tour guiado* · Categoría: Avisos y estados · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-tour.html

Recorrido guiado o anuncio de novedad: un globo que señala un elemento de la
página, con imagen opcional, título, texto y botones para avanzar.

- Un solo paso = anuncio («Nuevo: …» con «Ahora no» y «Abrir»).
- Varios pasos = recorrido con «Anterior», «Siguiente», contador y puntos.
- `spotlight` oscurece la página y deja a la vista el elemento señalado.
- Con `storage-key` recuerda que ya se vio y `auto-start` no lo repite.

Teclado: el foco pasa al globo; flechas izquierda/derecha cambian de paso y
Esc lo cierra. Al cerrar, el foco vuelve a donde estaba.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `auto-start` | `autoStart` | `boolean` | `false` | Se abre solo al cargar (si `storage-key` no indica que ya se vio). |
| `dismiss-label` | `dismissLabel` | `string` | — | Texto de «Ahora no» (descartar). |
| `done-label` | `doneLabel` | `string` | — | Texto del último botón (por defecto «Entendido» o «Finalizar»). |
| `hide-back` | `hideBack` | `boolean` | `false` | Oculta «Anterior». |
| `index` | `index` | `number` | `0` | Paso actual (desde 0). |
| `open` | `open` | `boolean` | `false` | Abierto. |
| `spotlight` | `spotlight` | `boolean` | `false` | Oscurece la página y resalta el elemento señalado. |
| `steps` | `steps` | `TourStep[] \| string` | `[]` | Pasos (array o JSON). |
| `storage-key` | `storageKey` | `string` | — | Recuerda en el navegador que el recorrido ya se completó o se descartó. |
| `variant` | `variant` | `"accent" \| "surface"` | `'accent'` | `accent`: globo de color de acento (anuncio). `surface`: globo claro. |
| `width` | `width` | `string` | `'320px'` | Ancho del globo. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiAction` | `{ index: number; step: TourStep; }` | Botón principal de un paso con `actionLabel`; detalle: índice y paso. |
| `samiClose` | `void` | — |
| `samiDismiss` | `{ index: number; }` | Se descartó («Ahora no», X o Esc); detalle: paso en el que estaba. |
| `samiFinish` | `void` | Se completó (último paso). |
| `samiOpen` | `void` | Abierto o cerrado (como los demás diálogos de SAMI). |
| `samiStepChange` | `{ index: number; step: TourStep; }` | Cambio de paso; detalle: índice y paso. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-tour')`.

| Método | Firma | Descripción |
|---|---|---|
| `close` | `close() => Promise<void>` | Cierra sin marcar como completado. |
| `next` | `next() => Promise<void>` | Siguiente paso (o termina en el último). |
| `prev` | `prev() => Promise<void>` | Paso anterior. |
| `resetSeen` | `resetSeen() => Promise<void>` | Olvida que se vio (para volver a mostrarlo con `auto-start`). |
| `start` | `start(index?: number) => Promise<void>` | Abre en el paso `index`. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `TourStep`

```ts
export interface TourStep {
  /** Selector del elemento que se señala. Sin él (o si no está visible), el paso sale centrado. */
  target?: string;
  title: string;
  text?: string;
  /** Imagen o ilustración arriba del texto. */
  image?: string;
  imageAlt?: string;
  /** Lado preferido respecto del elemento. */
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto';
  /** Texto del botón principal en este paso (p. ej. «Probar ahora»). */
  actionLabel?: string;
  /** Enlace del botón principal. */
  href?: string;
}
```

## Usa por dentro

`sami-close-button`, `sami-button`
