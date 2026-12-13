<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-cover-card>` — Tarjeta de portada

**Cover card** · *Cartão de capa* · Categoría: Viajes y turismo · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-cover-card.html

Tarjeta de portada: foto a todo el ancho con el nombre encima, sobre un
degradado oscuro. Para destinos («Cusco», «Puno»), ciudades, colecciones o
categorías destacadas. Con `href` toda la tarjeta es un enlace y muestra una
flecha; el texto sigue siendo el nombre del enlace.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `arrow` | `arrow` | `boolean` | `true` | Muestra la flecha cuando hay enlace. |
| `description` | `description` | `string` | — | Línea bajo el nombre («36 servicios · 74 lugares»). |
| `eyebrow` | `eyebrow` | `string` | — | Línea pequeña sobre el nombre («Región sur»). |
| `heading` | `heading` | `string` | — | **Obligatoria.** Nombre («Cusco»). |
| `href` | `href` | `string` | — | Enlace de toda la tarjeta. |
| `icon` | `icon` | `string` | — | Icono antes del nombre (p. ej. `map-pin`). |
| `image` | `image` | `string` | — | Foto de fondo. |
| `image-alt` | `imageAlt` | `string` | `''` | Texto alternativo de la foto; vacía si es decorativa (por defecto). |
| `level` | `level` | `2 \| 3 \| 4` | `3` | Nivel del título. |
| `ratio` | `ratio` | `string` | `'4 / 3'` | Proporción de la foto. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido extra sobre la foto, arriba (insignias, «Nuevo»). |

## Usa por dentro

`sami-icon`
