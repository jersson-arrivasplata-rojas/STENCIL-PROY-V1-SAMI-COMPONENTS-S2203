<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-date-picker>` — Selector de fecha

**Date picker** · *Seletor de data* · Categoría: Fechas y horas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-date-picker.html

Campo de fecha con calendario desplegable. Una fecha (`2025-03-14`) o un
rango con `range` (`2025-03-01/2025-03-31`); el valor siempre va en ISO.
Con `type="month"` se elige un mes (`2025-03`, o `2025-01/2025-06` con `range`)
en una rejilla de 12 meses: sustituye al input nativo type="month".

Teclado en el calendario: flechas día/semana, Re Pág/Av Pág mes,
Mayús + Re Pág/Av Pág año, Inicio/Fin semana, Enter elige, Esc cierra.
En meses: flechas mes/fila, Re Pág/Av Pág año, Inicio/Fin fila.
Para la hora usa un sami-text-field type="time": el selector nativo ya es accesible.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Mensaje de error. |
| `first-day-of-week` | `firstDayOfWeek` | `number` | `1` | Primer día de la semana: 1 = lunes (por defecto), 0 = domingo. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visualmente. |
| `hint` | `hint` | `string` | — | Texto de ayuda. |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `max` | `max` | `string` | — | Fecha (o mes) máxima elegible (ISO). |
| `min` | `min` | `string` | — | Fecha (o mes) mínima elegible (ISO). |
| `name` | `name` | `string` | — | name para formularios (input oculto con el valor ISO). |
| `placeholder` | `placeholder` | `string` | — | Texto cuando no hay fecha. |
| `range` | `range` | `boolean` | `false` | Elegir un rango de dos fechas. |
| `required` | `required` | `boolean` | `false` | Obligatorio. |
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño. |
| `type` | `type` | `"date" \| "month"` | `'date'` | Qué se elige: un día o un mes. |
| `value` | `value` | `string` | `''` | Fecha ISO (`YYYY-MM-DD`, o `YYYY-MM` con `type="month"`) o rango `inicio/fin` con `range`. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Se emite al elegir; el detalle es el valor ISO (o `inicio/fin`). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-date-picker')`.

| Método | Firma | Descripción |
|---|---|---|
| `setFocus` | `setFocus() => Promise<void>` | Lleva el foco al campo. |

## Usa por dentro

`sami-icon`
