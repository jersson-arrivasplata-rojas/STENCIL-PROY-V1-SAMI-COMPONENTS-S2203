<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-tooltip>` — Tooltip

**Tooltip** · *Tooltip* · Categoría: Modales y capas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-tooltip.html

Pista breve sobre un control: aparece al pasar el ratón (tras `delay` ms) o al
enfocarlo con teclado, y se cierra con Esc. Queda enlazada con aria-describedby.

Solo para información complementaria: en pantallas táctiles no hay hover,
así que nada imprescindible debe vivir únicamente en un tooltip.
Un botón solo-icono ya muestra su `label` como tooltip nativo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `delay` | `delay` | `number` | `400` | Retraso antes de mostrarse con el ratón (ms). Con teclado aparece al instante. |
| `describe` | `describe` | `boolean` | `true` | Enlaza la pista con aria-describedby. Desactívalo cuando la pista solo repite el nombre accesible del control (p. ej. iconos de una barra lateral contraída), para que el lector de pantalla no lo lea dos veces. |
| `placement` | `placement` | `"bottom" \| "left" \| "right" \| "top"` | `'top'` | Posición preferida; si no cabe, se coloca en el lado opuesto. |
| `text` | `text` | `string` | `''` | Texto de la pista. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | El elemento que dispara la pista (botón, icono, enlace…). |
