<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-datetime-button>` — Botón de fecha y hora

**Date and time button** · *Botão de data e hora* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-datetime-button.html

Botón de fecha u hora para móvil: muestra el valor como un campo y, al tocarlo, abre
una hoja inferior con un selector de rueda (día, mes y año; hora y minutos).
«Listo» guarda; «Cancelar», Esc, el fondo o el botón «atrás» descartan.
El valor es ISO: `2026-12-24`, `18:30` o `2026-12-24T18:30`. Con `name` se envía en formularios.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | — |
| `hint` | `hint` | `string` | — | Ayuda bajo el campo. |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `max-year` | `maxYear` | `number` | — | Último año de la rueda (por defecto, dentro de 10 años). |
| `min-year` | `minYear` | `number` | — | Primer año de la rueda (por defecto, hace 100 años). |
| `minute-step` | `minuteStep` | `number` | `1` | Paso de los minutos (1, 5, 15…). |
| `name` | `name` | `string` | — | Nombre para formularios. |
| `placeholder` | `placeholder` | `string` | — | Texto cuando no hay valor. |
| `type` | `type` | `"date" \| "datetime" \| "time"` | `'date'` | Qué se elige. |
| `value` | `value` | `string` | `''` | Valor ISO (`YYYY-MM-DD`, `HH:MM` o `YYYY-MM-DDTHH:MM`). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Se emite al confirmar con «Listo»: el valor ISO. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-datetime-button')`.

| Método | Firma | Descripción |
|---|---|---|
| `close` | `close() => Promise<void>` | Cierra el selector sin guardar. |
| `open` | `open() => Promise<void>` | Abre el selector. |

## Usa por dentro

`sami-icon`, `sami-sheet`, `sami-wheel-picker`, `sami-button`
