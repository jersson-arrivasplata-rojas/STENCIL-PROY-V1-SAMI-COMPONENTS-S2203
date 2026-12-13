<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-weekly-hours>` — Horario semanal

**Weekly hours** · *Horário semanal* · Categoría: Fechas y horas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-weekly-hours.html

Horario semanal: abierto/cerrado por día y uno o varios tramos de horas
(tienda, sede, atención al cliente, agenda de una persona).
- Cada día es un grupo con su interruptor y sus selectores de hora.
- «Copiar a todos los días» repite el horario del día en los demás abiertos.
- Avisa si un tramo cierra antes de abrir o si dos tramos se solapan.
- Solo emite su propio `samiChange` (con el horario completo): los
  eventos de los campos internos no salen del componente.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `default-range` | `defaultRange` | `string` | `'09:00-18:00'` | Horario que se pone al abrir un día cerrado. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visible. |
| `hint` | `hint` | `string` | — | Ayuda bajo el grupo. |
| `label` | `label` | `string` | — | **Obligatoria.** Etiqueta del grupo. |
| `max-ranges` | `maxRanges` | `number` | `3` | Tramos máximos por día. |
| `name` | `name` | `string` | — | Nombre para formularios (envía el JSON). |
| `step` | `step` | `number` | `30` | Minutos entre opciones de hora. |
| `value` | `value` | `"fri" \| "mon" \| "sat" \| "sun" \| "thu" \| "tue" \| "wed" \| [string, string][] \| string` | `{}` | Horario: `{"mon":[["09:00","18:00"]],"sat":[]}` (JSON u objeto). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `"fri" \| "mon" \| "sat" \| "sun" \| "thu" \| "tue" \| "wed" \| [string, string][]` | Al cambiar cualquier día; detalle: el horario completo. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `WeeklyHoursValue`

```ts
export type WeeklyHoursValue = Partial<Record<WeekdayKey, [string, string][]>>;
```

## Usa por dentro

`sami-switch`, `sami-time-picker`, `sami-icon`
