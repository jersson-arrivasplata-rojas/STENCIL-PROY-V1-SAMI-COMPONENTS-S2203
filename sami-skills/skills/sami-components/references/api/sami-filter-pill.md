<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-filter-pill>` — Filtro en píldora

**Filter pill** · *Filtro em pílula* · Categoría: Búsqueda y filtros · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-filter-pill.html

Filtro rápido en forma de píldora («Precio ▾», «Duración ▾») que abre un
panel con cualquier control dentro (casillas, rango, radio…). Si está
activo se rellena y muestra el resumen o el número de opciones elegidas.
Una fila de píldoras + `sami-facet` en un lateral es el patrón de
filtros «rápidos + avanzados» de los buscadores de viajes o inmuebles.

Sin panel (`toggle`), es un filtro de un toque («Wifi», «Piscina»).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `actions` | `actions` | `boolean` | `false` | Pie con «Borrar» y «Aplicar». |
| `active` | `active` | `boolean` | — | Activo (relleno). Por defecto: hay `summary` o `count`. |
| `align` | `align` | `"end" \| "start"` | `'start'` | Alineación del panel. |
| `apply-label` | `applyLabel` | `string` | — | Texto del botón de aplicar (p. ej. «Mostrar 36 resultados»). |
| `count` | `count` | `number` | `0` | Número de opciones elegidas (se muestra como contador). |
| `icon` | `icon` | `string` | — | Icono a la izquierda. |
| `label` | `label` | `string` | — | **Obligatoria.** Texto de la píldora. |
| `open` | `open` | `boolean` | `false` | Abierto. |
| `panel-width` | `panelWidth` | `string` | `'320px'` | Ancho del panel. |
| `summary` | `summary` | `string` | — | Resumen cuando está activo («S/ 50 – S/ 300»). Sustituye a la etiqueta. |
| `toggle` | `toggle` | `boolean` | `false` | Píldora de un toque, sin panel: alterna `active`. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiApply` | `void` | «Aplicar» (y cierra). |
| `samiClear` | `void` | «Borrar». |
| `samiClose` | `void` | — |
| `samiOpen` | `void` | Abierto o cerrado. |
| `samiToggle` | `boolean` | Cambió `active` en modo `toggle`; detalle: activo. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-filter-pill')`.

| Método | Firma | Descripción |
|---|---|---|
| `hide` | `hide() => Promise<void>` | Cierra el panel. |
| `show` | `show() => Promise<void>` | Abre el panel. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido del panel. |

## Usa por dentro

`sami-icon`, `sami-button`
