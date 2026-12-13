<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-rating>` — Valoración

**Rating** · *Avaliação* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-rating.html

Valoración con estrellas.
- Editable: grupo de radios nativos (flechas para cambiar, como cualquier
  radio). Pulsar la estrella elegida, o Supr/Retroceso, la quita (`clearable`).
- `readonly`: imagen con texto alternativo («4,5 de 5») y medias estrellas.
- `precision="0.5"` permite medias estrellas también al valorar.
- `labels` pone nombre a cada nivel («Malo … Excelente»): se ve al pasar
  el ratón o al elegir y lo leen los lectores de pantalla.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `caption` | `caption` | `string` | — | Texto tras el número en `readonly` (p. ej. «(128 reseñas)»). |
| `clearable` | `clearable` | `boolean` | `true` | Permite quitar la valoración. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visible. |
| `hint` | `hint` | `string` | — | Ayuda bajo el campo. |
| `icon` | `icon` | `"heart" \| "star"` | `'star'` | Forma: estrella o corazón. |
| `label` | `label` | `string` | — | Etiqueta (pregunta o criterio). |
| `labels` | `labels` | `string \| string[]` | — | Nombre de cada nivel, de menor a mayor: separados por comas o JSON. |
| `max` | `max` | `number` | `5` | Número de estrellas. |
| `name` | `name` | `string` | — | Nombre para formularios. |
| `precision` | `precision` | `0.5 \| 1` | `1` | Paso al valorar: 1 (estrellas enteras) o 0.5 (medias). |
| `readonly` | `readonly` | `boolean` | `false` | Solo lectura (muestra un promedio). |
| `show-value` | `showValue` | `boolean` | `false` | Muestra el número junto a las estrellas. |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño. |
| `value` | `value` | `number` | `0` | Valor (0 = sin valorar). En `readonly` admite decimales. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `number` | Se emite al cambiar; detalle: el nuevo valor (0 al quitar). |
