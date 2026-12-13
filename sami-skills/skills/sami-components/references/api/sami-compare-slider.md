<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-compare-slider>` — Comparador antes y después

**Before and after slider** · *Comparador antes e depois* · Categoría: Medios e imágenes · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-compare-slider.html

Comparador «antes / después»: dos imágenes superpuestas y un divisor que se
arrastra (o se mueve con las flechas, Inicio y Fin) para descubrir una u otra.
El divisor es un `input type="range"` nativo, así que funciona con teclado,
lectores de pantalla y táctil sin código extra.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `after-alt` | `afterAlt` | `string` | `''` | Texto alternativo de la imagen «después». |
| `after-label` | `afterLabel` | `string` | — | Etiqueta visible sobre «después». |
| `after-src` | `afterSrc` | `string` | — | **Obligatoria.** Imagen «después» (a la derecha). |
| `before-alt` | `beforeAlt` | `string` | `''` | Texto alternativo de la imagen «antes». |
| `before-label` | `beforeLabel` | `string` | — | Etiqueta visible sobre «antes» (vacío: la traducción de «Antes»). |
| `before-src` | `beforeSrc` | `string` | — | **Obligatoria.** Imagen «antes» (a la izquierda). |
| `hide-labels` | `hideLabels` | `boolean` | `false` | Oculta las etiquetas «Antes» y «Después». |
| `label` | `label` | `string` | — | Nombre accesible del control (por defecto «Comparar antes y después»). |
| `ratio` | `ratio` | `string` | `'16 / 9'` | Proporción del marco. |
| `value` | `value` | `number` | `50` | Posición del divisor, 0–100. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `number` | Al mover el divisor; detalle: posición 0–100. |

## Usa por dentro

`sami-icon`
