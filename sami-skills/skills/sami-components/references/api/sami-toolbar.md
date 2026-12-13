<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-toolbar>` — Barra de herramientas móvil

**Mobile toolbar** · *Barra de ferramentas móvel* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-toolbar.html

Barra superior de una pantalla de app: botón atrás, título y acciones.
Respeta la muesca (`--sami-safe-top`) y usa el alto de barra del modo (56 px en
Android, 44 px en iOS). El botón atrás emite `samiBack` (cancelable); dentro de
`sami-nav-stack` vuelve a la pantalla anterior; si no, va a `back-href` o atrás en el historial.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `back` | `back` | `boolean` | `false` | Muestra el botón atrás. |
| `back-href` | `backHref` | `string` | — | Adónde lleva el botón atrás fuera de `sami-nav-stack`. |
| `back-label` | `backLabel` | `string` | — | Texto del botón atrás (nombre accesible y, en pantallas anchas, visible). |
| `heading` | `heading` | `string` | — | Título de la pantalla. |
| `heading-level` | `headingLevel` | `1 \| 2 \| 3` | `1` | Nivel del título (1 por defecto: el título de la pantalla). |
| `sticky` | `sticky` | `boolean` | `true` | Fija la barra arriba al hacer scroll. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiBack` | `void` | Pulsar atrás. Cancelable: con `preventDefault()` no se navega. |

## Slots

| Slot | Contenido |
|---|---|
| `end` | Acciones a la derecha. |
| `start` | Acciones a la izquierda (si no hay botón atrás). |

## Usa por dentro

`sami-icon`
