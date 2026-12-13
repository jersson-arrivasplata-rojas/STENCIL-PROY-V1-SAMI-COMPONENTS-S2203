<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-time-slots>` — Horarios disponibles

**Available time slots** · *Horários disponíveis* · Categoría: Fechas y horas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-time-slots.html

Elección de día y hora entre huecos libres (citas, reservas, demos, recogidas).
- Dos grupos de radios nativos: días (con cuántas horas quedan) y horas.
  Las flechas se mueven dentro de cada grupo, como en cualquier radio.
- Las horas ocupadas (`taken`) y las ya pasadas (`min`, por defecto ahora)
  salen deshabilitadas y se anuncian como «ocupada».
- Valor: «AAAA-MM-DDTHH:MM» (hora local). Con `name` viaja en el formulario.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `closed-days` | `closedDays` | `number[] \| string` | `[0]` | Días cerrados de la semana (0 = domingo … 6 = sábado). |
| `days` | `days` | `number` | `7` | Días visibles a la vez. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Mensaje de error. |
| `from` | `from` | `string` | `'09:00'` | Primera hora del día («HH:MM»). |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visible. |
| `hint` | `hint` | `string` | — | Ayuda bajo el campo. |
| `hour-cycle` | `hourCycle` | `"12" \| "24" \| "auto"` | `'auto'` | Formato de hora: el del idioma (`auto`), 24 h o 12 h (a. m. / p. m.). Igual que sami-time-picker. |
| `interval` | `interval` | `number` | `30` | Minutos entre huecos. |
| `label` | `label` | `string` | — | **Obligatoria.** Etiqueta del grupo. |
| `min` | `min` | `string` | — | Primer momento reservable («AAAA-MM-DDTHH:MM»). Por defecto, ahora. `none` para no limitar. |
| `name` | `name` | `string` | — | Nombre para formularios. |
| `start` | `start` | `string` | — | Primer día que se muestra («AAAA-MM-DD»). Por defecto, hoy. |
| `taken` | `taken` | `string \| string[]` | — | Huecos ocupados: «AAAA-MM-DDTHH:MM» (un día) o «HH:MM» (todos los días). JSON o lista separada por comas. |
| `to` | `to` | `string` | `'18:00'` | Hora de cierre («HH:MM»): el último hueco empieza antes. |
| `value` | `value` | `string` | — | Hueco elegido: «AAAA-MM-DDTHH:MM». |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Al elegir una hora; detalle: «AAAA-MM-DDTHH:MM». |
| `samiDayChange` | `string` | Al cambiar de día; detalle: «AAAA-MM-DD». |

## Usa por dentro

`sami-icon`
