<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-time-picker>` — Selector de hora

**Time picker** · *Seletor de hora* · Categoría: Fechas y horas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-time-picker.html

Campo de hora con lista de horas propia (no el selector nativo, cuyo estilo
cambia en cada navegador). Se puede escribir la hora con el formato que sea
o elegirla de la lista con ratón o flechas. Patrón combobox de ARIA 1.2.

El valor siempre es "HH:MM" en 24 h; lo que se muestra sigue el idioma
(24 h en español, 12 h en inglés de EE. UU.) o `hour-cycle`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Mensaje de error; activa aria-invalid. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta (sigue disponible para lectores de pantalla). |
| `hint` | `hint` | `string` | — | Ayuda bajo el campo. |
| `hour-cycle` | `hourCycle` | `"12" \| "24" \| "auto"` | `'auto'` | Reloj de 12 o 24 horas; `auto` sigue el idioma de la página. |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `max` | `max` | `string` | — | Hora máxima "HH:MM". |
| `min` | `min` | `string` | — | Hora mínima "HH:MM". |
| `name` | `name` | `string` | — | Nombre para formularios (se envía "HH:MM"). |
| `placeholder` | `placeholder` | `string` | — | Texto de ejemplo. |
| `required` | `required` | `boolean` | `false` | Obligatorio. |
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño. |
| `step` | `step` | `number` | `30` | Minutos entre opciones de la lista. |
| `value` | `value` | `string` | `''` | Valor "HH:MM" (24 h). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Se emite al elegir o escribir una hora válida; detalle "HH:MM" (o "" al borrar). |

## Usa por dentro

`sami-icon`
