# sami-calendar



<!-- Auto Generated Below -->


## Overview

Calendario con vistas de día, semana laboral, semana, mes y agenda.
Rejilla por horas con horario laboral sombreado, zona horaria, línea de
«ahora», eventos que se solapan en carriles y fila «Todo el día».

Interacción (opcional): `selectable` permite arrastrar sobre huecos para
elegir un intervalo (`samiRangeSelect`); `editable` permite mover y
redimensionar eventos con el ratón, el dedo o el teclado (Alt + flechas;
Alt + Mayús + ↑/↓ cambia la duración), emitiendo `samiEventChange`
(cancelable). `peek` abre una ficha con detalles y «Unirse».

No guarda datos: la app recibe los eventos y decide (p. ej. con un sami-drawer).

## Properties

| Property         | Attribute           | Description                                                                                                       | Type                                                   | Default                            |
| ---------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------- |
| `editable`       | `editable`          | Permite mover y redimensionar eventos (ratón, táctil y teclado).                                                  | `boolean`                                              | `false`                            |
| `endHour`        | `end-hour`          | Última hora de la rejilla (1–24).                                                                                 | `number`                                               | `24`                               |
| `events`         | `events`            | Eventos: array o JSON. Con `editable`, el componente asigna un array nuevo al mover un evento.                    | `CalendarEvent[] \| string`                            | `[]`                               |
| `firstDayOfWeek` | `first-day-of-week` | Primer día de la semana: 1 = lunes, 0 = domingo.                                                                  | `number`                                               | `1`                                |
| `label`          | `label`             | Nombre accesible.                                                                                                 | `string`                                               | `undefined`                        |
| `maxPerDay`      | `max-per-day`       | Eventos visibles por día en el mes antes de «+N más».                                                             | `number`                                               | `3`                                |
| `month`          | `month`             | Mes visible (`YYYY-MM`) o una fecha ISO (las vistas de día y semana abren en esa fecha). Por defecto, hoy.        | `string`                                               | `undefined`                        |
| `peek`           | `peek`              | Ficha de detalle al pulsar un evento (título, hora, lugar, asistentes, «Unirse»).                                 | `boolean`                                              | `false`                            |
| `selectable`     | `selectable`        | Permite elegir un intervalo arrastrando sobre huecos libres.                                                      | `boolean`                                              | `true`                             |
| `showTimezone`   | `show-timezone`     | Muestra la zona horaria en la esquina de la rejilla.                                                              | `boolean`                                              | `true`                             |
| `showViewToggle` | `show-view-toggle`  | Muestra el selector de vista en la cabecera.                                                                      | `boolean`                                              | `true`                             |
| `slotMinutes`    | `slot-minutes`      | Paso en minutos para seleccionar, mover y redimensionar (15, 30 o 60).                                            | `number`                                               | `30`                               |
| `startHour`      | `start-hour`        | Primera hora de la rejilla (0–23). La rejilla se desplaza; al abrir se centra en el horario laboral o en «ahora». | `number`                                               | `0`                                |
| `view`           | `view`              | Vista.                                                                                                            | `"agenda" \| "day" \| "month" \| "week" \| "workweek"` | `'month'`                          |
| `views`          | `views`             | Vistas disponibles en el selector, separadas por comas.                                                           | `string`                                               | `'day,workweek,week,month,agenda'` |
| `workDays`       | `work-days`         | Días laborables (0 = domingo … 6 = sábado), separados por comas. Definen la «semana laboral».                     | `string`                                               | `'1,2,3,4,5'`                      |
| `workHours`      | `work-hours`        | Horario laboral (`HH:MM-HH:MM`): fuera de él la rejilla se sombrea. Vacío lo desactiva.                           | `string`                                               | `'08:00-18:00'`                    |


## Events

| Event             | Description                                                                              | Type                                                                |
| ----------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `samiDateClick`   | Clic en un día o en un hueco de la rejilla; detalle: fecha ISO (con hora en la rejilla). | `CustomEvent<string>`                                               |
| `samiEventChange` | Evento movido o redimensionado; cancelable para rechazar el cambio (p. ej. conflicto).   | `CustomEvent<CalendarChange>`                                       |
| `samiEventClick`  | Clic en un evento; detalle: el evento.                                                   | `CustomEvent<CalendarEvent>`                                        |
| `samiEventOpen`   | «Abrir» en la ficha (o doble clic en el evento); detalle: el evento.                     | `CustomEvent<CalendarEvent>`                                        |
| `samiMonthChange` | Cambio de mes; detalle: `YYYY-MM`.                                                       | `CustomEvent<string>`                                               |
| `samiRangeSelect` | Intervalo elegido arrastrando; detalle: `{ start, end }` ISO con hora.                   | `CustomEvent<{ start: string; end: string; }>`                      |
| `samiViewChange`  | Cambio de vista; detalle: la vista.                                                      | `CustomEvent<"agenda" \| "day" \| "month" \| "week" \| "workweek">` |


## Slots

| Slot        | Description                                                 |
| ----------- | ----------------------------------------------------------- |
| `"actions"` | Botones de la cabecera («Nueva reunión», «Reunirse ahora»). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-close-button](../../atoms/close-button)
- [sami-avatar-group](../../molecules/avatar-group)
- [sami-button](../../atoms/button)
- [sami-segmented](../../molecules/segmented)

### Graph
```mermaid
graph TD;
  sami-calendar --> sami-icon
  sami-calendar --> sami-close-button
  sami-calendar --> sami-avatar-group
  sami-calendar --> sami-button
  sami-calendar --> sami-segmented
  sami-close-button --> sami-icon
  sami-avatar-group --> sami-avatar
  sami-button --> sami-icon
  sami-segmented --> sami-icon
  style sami-calendar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
