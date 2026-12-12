# sami-calendar



<!-- Auto Generated Below -->


## Overview

Calendario mensual con eventos (y vista agenda para listas o pantallas
pequeñas). No gestiona datos: emite samiDateClick para crear y
samiEventClick para abrir, y la app decide (p. ej. con un sami-drawer).

## Properties

| Property         | Attribute           | Description                                                      | Type                        | Default     |
| ---------------- | ------------------- | ---------------------------------------------------------------- | --------------------------- | ----------- |
| `events`         | `events`            | Eventos: array o JSON.                                           | `CalendarEvent[] \| string` | `[]`        |
| `firstDayOfWeek` | `first-day-of-week` | Primer día de la semana: 1 = lunes, 0 = domingo.                 | `number`                    | `1`         |
| `label`          | `label`             | Nombre accesible.                                                | `string`                    | `undefined` |
| `maxPerDay`      | `max-per-day`       | Eventos visibles por día antes de «+N más».                      | `number`                    | `3`         |
| `month`          | `month`             | Mes visible (`YYYY-MM` o una fecha ISO). Por defecto, el actual. | `string`                    | `undefined` |
| `showViewToggle` | `show-view-toggle`  | Muestra el selector Mes/Agenda en la cabecera.                   | `boolean`                   | `true`      |
| `view`           | `view`              | Vista.                                                           | `"agenda" \| "month"`       | `'month'`   |


## Events

| Event             | Description                                          | Type                         |
| ----------------- | ---------------------------------------------------- | ---------------------------- |
| `samiDateClick`   | Clic en un día (número del día); detalle: fecha ISO. | `CustomEvent<string>`        |
| `samiEventClick`  | Clic en un evento; detalle: el evento.               | `CustomEvent<CalendarEvent>` |
| `samiMonthChange` | Cambio de mes; detalle: `YYYY-MM`.                   | `CustomEvent<string>`        |


## Dependencies

### Depends on

- [sami-button](../../atoms/button)
- [sami-segmented](../../molecules/segmented)

### Graph
```mermaid
graph TD;
  sami-calendar --> sami-button
  sami-calendar --> sami-segmented
  sami-button --> sami-icon
  sami-segmented --> sami-icon
  style sami-calendar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
